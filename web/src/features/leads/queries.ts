import "server-only";
import { createClient } from "@/lib/supabase/server";
import { PAGE_SIZE, type LeadFilters } from "./filters";

// Todas las consultas usan la sesión del admin: la RLS decide qué se ve (RN-01).
export async function listLeads({ status, q, page }: LeadFilters) {
  const supabase = await createClient();
  const from = (page - 1) * PAGE_SIZE;
  let query = supabase
    .from("leads")
    .select("id,name,email,organization_name,status,created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);
  if (status) query = query.eq("status", status);
  if (q) query = query.or(`name.ilike.%${q}%,email.ilike.%${q}%,organization_name.ilike.%${q}%`);

  const { data, count, error } = await query;
  if (error) throw new Error(`No se pudo listar leads (${error.code})`);
  return { rows: data ?? [], total: count ?? 0 };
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
