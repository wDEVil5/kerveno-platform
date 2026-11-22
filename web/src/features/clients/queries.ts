import "server-only";
import { createClient } from "@/lib/supabase/server";

export async function listClients(q: string) {
  let query = (await createClient())
    .from("clients").select("id,name,company_name,email,created_at").order("name").limit(200);
  if (q) query = query.or(`name.ilike.%${q}%,company_name.ilike.%${q}%,email.ilike.%${q}%`);
  const { data, error } = await query;
  if (error) throw new Error(`No se pudo listar clientes (${error.code})`);
  return data ?? [];
}

export async function getClient(id: string) {
  const supabase = await createClient();
  const { data: client, error } = await supabase.from("clients").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error("No se pudo cargar el cliente");
  if (!client) return null;
  const [quotes, leads] = await Promise.all([
    supabase.from("quotes").select("id,title,status,revision,total,currency,created_at")
      .eq("client_id", id).eq("is_current", true).order("created_at", { ascending: false }),
    supabase.from("leads").select("id,name,status,created_at").eq("client_id", id).order("created_at", { ascending: false }),
  ]);
  if (quotes.error || leads.error) throw new Error("No se pudo cargar el cliente");
  return { client, quotes: quotes.data ?? [], leads: leads.data ?? [] };
}
