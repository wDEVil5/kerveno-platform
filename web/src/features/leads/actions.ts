"use server";

import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { validateLead, type LeadFormState } from "./validation";

const POLICY_VERSION = "borrador-2026-11"; // actualizar al publicar el aviso de privacidad real
const SOURCE = "web:contacto";
const MAX_PER_HOUR = 5;
const MIN_FILL_MS = 3000;

// shortcut: contador en memoria por instancia (no compartido en serverless), subir a Redis/DB al desplegar.
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_HOUR;
}

export async function submitLead(_prev: LeadFormState, formData: FormData): Promise<LeadFormState> {
  const raw: Record<string, string> = {};
  for (const [k, val] of formData.entries()) if (typeof val === "string") raw[k] = val;

  // Trampas anti-spam: se responde como éxito para no dar pistas, y no se guarda nada.
  const elapsed = Date.now() - Number(raw.mounted_at);
  if (raw.website || (elapsed >= 0 && elapsed < MIN_FILL_MS)) return { status: "success" };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (rateLimited(ip)) {
    return { status: "error", message: "Recibimos varias solicitudes desde tu conexión. Inténtalo de nuevo más tarde.", values: raw };
  }

  const parsed = validateLead(raw);
  if (!parsed.ok) return { status: "error", errors: parsed.errors, values: raw };

  const d = parsed.data;
  const { error } = await createAdminClient().rpc("create_lead", {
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
    return { status: "error", message: "No pudimos enviar tu solicitud. Inténtalo de nuevo en unos minutos.", values: raw };
  }
  return { status: "success" };
}
