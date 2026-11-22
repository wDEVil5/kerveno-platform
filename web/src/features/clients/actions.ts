"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/features/auth/session";
import { createClient } from "@/lib/supabase/server";

export type ClientActionState = { message?: string; values?: Record<string, string> };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+()\-\s]{6,40}$/;

export async function createClientAction(_prev: ClientActionState, fd: FormData): Promise<ClientActionState> {
  await requireAdmin();
  const v = (k: string) => String(fd.get(k) ?? "").trim();
  const values = Object.fromEntries(["name", "company_name", "main_contact", "email", "phone"].map((k) => [k, v(k)]));

  if (!values.name) return { message: "Indica el nombre del cliente.", values };
  if (values.name.length > 200 || values.company_name.length > 200 || values.main_contact.length > 200) {
    return { message: "Un campo es demasiado largo.", values };
  }
  if (values.email && !EMAIL.test(values.email)) return { message: "Revisa el formato del correo.", values };
  if (values.phone && !PHONE.test(values.phone)) return { message: "Revisa el número de teléfono.", values };

  const { data, error } = await (await createClient()).rpc("create_client", {
    p_name: values.name, p_company: values.company_name || null, p_contact: values.main_contact || null,
    p_email: values.email || null, p_phone: values.phone || null,
  });
  if (error || !data) {
    console.error("create_client falló", error?.code);
    return { message: "No se pudo crear el cliente. Inténtalo de nuevo.", values };
  }
  redirect(`/admin/clientes/${data.id}`);
}

// Convierte una oportunidad en cliente (idempotente) y sigue a la ficha o a una nueva cotización.
export async function createClientFromLead(leadId: string, next: "client" | "quote"): Promise<void> {
  await requireAdmin();
  if (!UUID.test(leadId)) redirect("/admin");
  const { data, error } = await (await createClient()).rpc("create_client_from_lead", { p_lead_id: leadId });
  if (error || !data) {
    console.error("create_client_from_lead falló", error?.code);
    redirect(`/admin/leads/${leadId}`);
  }
  redirect(next === "quote" ? `/admin/cotizaciones/nueva?lead=${leadId}&client=${data.id}` : `/admin/clientes/${data.id}`);
}
