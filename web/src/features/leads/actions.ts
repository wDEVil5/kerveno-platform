"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { POLICY_VERSION } from "@/features/legal/policy";
import { acknowledgeLead, notifyNewLead } from "@/features/notifications/brevo";
import { createAdminClient } from "@/lib/supabase/admin";
import { validateLead, type LeadFormState } from "./validation";

const SOURCE = "web:contacto";
const MAX_PER_HOUR = 5;
const MIN_FILL_MS = 3000;
const SEND_ERROR = "No pudimos enviar tu solicitud. Inténtalo de nuevo en unos minutos.";

// Contador en la base de datos (compartido entre instancias). La clave es un hash: no se guarda la IP en claro.
async function rateLimited(ip: string) {
  const key = createHash("sha256").update(`lead:${ip}`).digest("hex");
  const { data, error } = await createAdminClient().rpc("check_rate_limit", {
    p_key: key, p_max: MAX_PER_HOUR, p_window: "1 hour",
  });
  if (error) {
    console.error("check_rate_limit falló", error.code);
    return false; // si falla el contador no se bloquea a una persona real
  }
  return data === false;
}

export async function submitLead(_prev: LeadFormState, formData: FormData): Promise<LeadFormState> {
  const raw: Record<string, string> = {};
  for (const [k, val] of formData.entries()) if (typeof val === "string") raw[k] = val;

  // Trampas anti-spam: se responde como éxito para no dar pistas, y no se guarda nada.
  const elapsed = Date.now() - Number(raw.mounted_at);
  if (raw.website || (elapsed >= 0 && elapsed < MIN_FILL_MS)) return { status: "success" };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (await rateLimited(ip)) {
    return { status: "error", message: "Recibimos varias solicitudes desde tu conexión. Inténtalo de nuevo más tarde.", values: raw };
  }

  const parsed = validateLead(raw);
  if (!parsed.ok) return { status: "error", errors: parsed.errors, values: raw };

  const d = parsed.data;
  const { data: leadId, error } = await createAdminClient().rpc("create_lead", {
    p_name: d.name,
    p_email: d.email,
    p_phone: d.phone,
    p_organization_name: d.organization_name,
    p_need: d.need,
    p_objective: d.objective,
    p_timeline: d.timeline,
    p_budget_range: d.budget_range,
    p_source: SOURCE,
    p_policy_version: POLICY_VERSION,
    p_marketing: d.marketing,
  });

  if (error) {
    console.error("create_lead falló", error.code); // sin PII
    return { status: "error", message: SEND_ERROR, values: raw };
  }
  // Después de responder: el aviso por correo nunca retrasa ni rompe el envío del formulario.
  if (typeof leadId === "string") after(() => Promise.all([notifyNewLead(leadId, d.name), acknowledgeLead(d.email, d.name)]));
  return { status: "success" };
}
