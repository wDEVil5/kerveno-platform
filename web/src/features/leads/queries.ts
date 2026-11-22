import "server-only";
import { createClient } from "@/lib/supabase/server";
import { countByStatus } from "@/lib/tabs";
import { PAGE_SIZE } from "./filters";

// Todas las consultas usan la sesión del admin: la RLS decide qué se ve (RN-01).
export async function listLeads({ statuses, q, page }: { statuses: readonly string[] | null; q: string; page: number }) {
  const supabase = await createClient();
  const from = (page - 1) * PAGE_SIZE;
  let query = supabase
    .from("leads")
    .select("id,name,email,organization_name,need,status,created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);
  if (statuses) query = query.in("status", [...statuses]);
  if (q) query = query.or(`name.ilike.%${q}%,email.ilike.%${q}%,organization_name.ilike.%${q}%`);

  const { data, count, error } = await query;
  if (error) throw new Error(`No se pudo listar leads (${error.code})`);
  return { rows: data ?? [], total: count ?? 0 };
}

// shortcut: conteos en memoria sobre un máximo de 1000 filas; pasar a una consulta agrupada si el volumen lo exige.
export async function leadStatusCounts() {
  const { data, error } = await (await createClient()).from("leads").select("status").limit(1000);
  if (error) throw new Error(`No se pudo contar leads (${error.code})`);
  return countByStatus(data ?? []);
}

export async function getLeadQuotes(leadId: string) {
  const { data } = await (await createClient())
    .from("quotes").select("id,title,status,revision,total,currency,is_current")
    .eq("lead_id", leadId).eq("is_current", true).order("created_at", { ascending: false });
  return data ?? [];
}

export async function getLead(id: string) {
  const supabase = await createClient();
  const [lead, events, consents] = await Promise.all([
    supabase.from("leads").select("*").eq("id", id).maybeSingle(),
    supabase.from("lead_events").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
    supabase.from("contact_consents").select("purpose,version,consented_at").eq("lead_id", id).order("purpose"),
  ]);
  if (lead.error || events.error || consents.error) throw new Error("No se pudo cargar el lead");
  return { lead: lead.data, events: events.data ?? [], consents: consents.data ?? [] };
}

export async function getLeadSummary(id: string) {
  const { data } = await (await createClient())
    .from("leads").select("id,name,organization_name,client_id").eq("id", id).maybeSingle();
  return data;
}
