import "server-only";
import { createClient } from "@/lib/supabase/server";
import { byUrgency, leadItem, projectItem, quoteItem, type AttentionItem } from "./rules";

const first = <T,>(v: T | T[] | null | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;

export async function getOverview(now: Date) {
  const supabase = await createClient();
  const [leads, quotes, projects, leadStatuses] = await Promise.all([
    supabase.from("leads").select("id,name,organization_name,created_at").eq("status", "nuevo").order("created_at").limit(25),
    supabase.from("quotes").select("id,title,valid_until,sent_at,clients(name)").eq("is_current", true).eq("status", "enviada").limit(50),
    supabase.from("projects").select("id,name,status,due_at,clients(name)").not("status", "in", "(entregado,cerrado,cancelado)").limit(100),
    supabase.from("leads").select("status").limit(1000),
  ]);
  if (leads.error || quotes.error || projects.error || leadStatuses.error) throw new Error("No se pudo cargar el inicio");

  const items: AttentionItem[] = [
    ...(leads.data ?? []).map((l) => leadItem(l, now)),
    ...(quotes.data ?? []).map((q) => quoteItem({ ...q, client: first(q.clients)?.name ?? null }, now)),
    ...(projects.data ?? []).map((p) => projectItem({ ...p, client: first(p.clients)?.name ?? null }, now)),
  ].filter((i): i is AttentionItem => i !== null).sort(byUrgency);

  const open = (s: string) => (leadStatuses.data ?? []).filter((l) => l.status === s).length;
  return {
    items,
    counts: {
      nuevas: open("nuevo"),
      enCurso: ["contactado", "diagnosticado", "cotizado", "en_espera"].reduce((n, s) => n + open(s), 0),
      cotizacionesEnviadas: quotes.data?.length ?? 0,
      proyectosActivos: projects.data?.length ?? 0,
    },
  };
}
