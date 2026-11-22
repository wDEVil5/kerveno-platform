import "server-only";
import { countByStatus } from "@/lib/tabs";
import { createClient } from "@/lib/supabase/server";

export const QUOTES_PAGE_SIZE = 25;

// Lista solo las revisiones vigentes; las anteriores se ven desde la cotización (RN-04).
export async function listQuotes({ statuses, q, page }: { statuses: readonly string[] | null; q: string; page: number }) {
  const from = (page - 1) * QUOTES_PAGE_SIZE;
  let query = (await createClient())
    .from("quotes")
    .select("id,title,status,revision,total,currency,valid_until,created_at,clients!inner(id,name)", { count: "exact" })
    .eq("is_current", true)
    .order("created_at", { ascending: false })
    .range(from, from + QUOTES_PAGE_SIZE - 1);
  if (statuses) query = query.in("status", [...statuses]);
  if (q) query = query.or(`title.ilike.%${q}%`);
  const { data, count, error } = await query;
  if (error) throw new Error(`No se pudo listar cotizaciones (${error.code})`);
  return { rows: data ?? [], total: count ?? 0 };
}

// shortcut: conteos en memoria sobre un máximo de 1000 filas; pasar a una consulta agrupada si el volumen lo exige.
export async function quoteStatusCounts() {
  const { data, error } = await (await createClient()).from("quotes").select("status").eq("is_current", true).limit(1000);
  if (error) throw new Error(`No se pudo contar cotizaciones (${error.code})`);
  return countByStatus(data ?? []);
}

export async function getQuote(id: string) {
  const supabase = await createClient();
  const { data: quote, error } = await supabase
    .from("quotes").select("*, clients(id,name,company_name)").eq("id", id).maybeSingle();
  if (error) throw new Error("No se pudo cargar la cotización");
  if (!quote) return null;
  const [items, revisions] = await Promise.all([
    supabase.from("quote_items").select("*").eq("quote_id", id).order("position"),
    supabase.from("quotes").select("id,revision,status,is_current").eq("group_id", quote.group_id).order("revision", { ascending: false }),
  ]);
  if (items.error || revisions.error) throw new Error("No se pudo cargar la cotización");
  return { quote, items: items.data ?? [], revisions: revisions.data ?? [] };
}
