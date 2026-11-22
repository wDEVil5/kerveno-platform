import "server-only";
import { createClient } from "@/lib/supabase/server";

export const QUOTES_PAGE_SIZE = 25;

// Lista solo las revisiones vigentes; las anteriores se ven desde la cotización (RN-04).
export async function listQuotes(status: string | null, page: number) {
  const from = (page - 1) * QUOTES_PAGE_SIZE;
  let q = (await createClient())
    .from("quotes")
    .select("id,title,status,revision,total,currency,valid_until,created_at,clients(id,name)", { count: "exact" })
    .eq("is_current", true)
    .order("created_at", { ascending: false })
    .range(from, from + QUOTES_PAGE_SIZE - 1);
  if (status) q = q.eq("status", status);
  const { data, count, error } = await q;
  if (error) throw new Error(`No se pudo listar cotizaciones (${error.code})`);
  return { rows: data ?? [], total: count ?? 0 };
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
