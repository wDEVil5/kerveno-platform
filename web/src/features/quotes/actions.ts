"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/features/auth/session";
import { createClient } from "@/lib/supabase/server";
import { parseQuoteForm } from "./validation";

export type QuoteActionState = { ok?: boolean; message?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STATUS_TARGETS = ["enviada", "aceptada", "rechazada", "vencida"];

// 22023 = regla de negocio con mensaje en español pensado para mostrarse; el resto es genérico.
function fail(error: { code?: string; message: string }, what: string): QuoteActionState {
  console.error(`${what} falló`, error.code);
  if (error.code === "22023") return { message: error.message };
  if (error.code === "23514") return { message: "Revisa los datos: hay valores fuera de rango." };
  return { message: "No se pudo completar la acción. Inténtalo de nuevo." };
}

export async function createQuote(_prev: QuoteActionState, fd: FormData): Promise<QuoteActionState> {
  await requireAdmin();
  const clientId = String(fd.get("client_id") ?? "");
  const leadId = String(fd.get("lead_id") ?? "");
  if (!UUID.test(clientId)) return { message: "Selecciona un cliente." };
  if (leadId && !UUID.test(leadId)) return { message: "Solicitud no válida." };
  const parsed = parseQuoteForm(fd);
  if (!parsed.ok) return { message: parsed.message };

  const d = parsed.data;
  const { data, error } = await (await createClient()).rpc("create_quote", {
    p_client_id: clientId, p_lead_id: leadId || null, p_title: d.title, p_currency: d.currency,
    p_tax_rate: d.tax_rate, p_valid_until: d.valid_until, p_scope: d.scope, p_exclusions: d.exclusions,
    p_items: d.items,
  });
  if (error || !data) return fail(error ?? { message: "" }, "create_quote");
  revalidatePath("/admin/cotizaciones");
  redirect(`/admin/cotizaciones/${data.id}`);
}

export async function saveQuote(quoteId: string, _prev: QuoteActionState, fd: FormData): Promise<QuoteActionState> {
  await requireAdmin();
  if (!UUID.test(quoteId)) return { message: "Solicitud no válida." };
  const parsed = parseQuoteForm(fd);
  if (!parsed.ok) return { message: parsed.message };

  const d = parsed.data;
  const { error } = await (await createClient()).rpc("save_quote", {
    p_id: quoteId, p_title: d.title, p_currency: d.currency, p_tax_rate: d.tax_rate,
    p_valid_until: d.valid_until, p_scope: d.scope, p_exclusions: d.exclusions, p_items: d.items,
  });
  if (error) return fail(error, "save_quote");
  revalidatePath(`/admin/cotizaciones/${quoteId}`);
  return { ok: true, message: "Borrador guardado." };
}

export async function setQuoteStatus(quoteId: string, _prev: QuoteActionState, fd: FormData): Promise<QuoteActionState> {
  await requireAdmin();
  const to = String(fd.get("to") ?? "");
  if (!UUID.test(quoteId) || !STATUS_TARGETS.includes(to)) return { message: "Solicitud no válida." };

  const { error } = await (await createClient()).rpc("set_quote_status", { p_id: quoteId, p_new_status: to });
  if (error) return fail(error, "set_quote_status");
  revalidatePath(`/admin/cotizaciones/${quoteId}`);
  revalidatePath("/admin/cotizaciones");
  return { ok: true, message: "Estado actualizado." };
}

export async function reviseQuote(quoteId: string): Promise<QuoteActionState> {
  await requireAdmin();
  if (!UUID.test(quoteId)) return { message: "Solicitud no válida." };
  const { data, error } = await (await createClient()).rpc("revise_quote", { p_id: quoteId });
  if (error || !data) return fail(error ?? { message: "" }, "revise_quote");
  revalidatePath("/admin/cotizaciones");
  redirect(`/admin/cotizaciones/${data.id}`);
}
