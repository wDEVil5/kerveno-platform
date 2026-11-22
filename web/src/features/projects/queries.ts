import "server-only";
import { countByStatus } from "@/lib/tabs";
import { createClient } from "@/lib/supabase/server";

export const PROJECTS_PAGE_SIZE = 25;

export async function listProjects(statuses: readonly string[] | null, page: number) {
  const from = (page - 1) * PROJECTS_PAGE_SIZE;
  let q = (await createClient())
    .from("projects")
    .select("id,name,status,due_at,created_at,clients(id,name)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + PROJECTS_PAGE_SIZE - 1);
  if (statuses) q = q.in("status", [...statuses]);
  const { data, count, error } = await q;
  if (error) throw new Error(`No se pudo listar proyectos (${error.code})`);
  return { rows: data ?? [], total: count ?? 0 };
}

// shortcut: conteos en memoria sobre un máximo de 1000 filas; pasar a una consulta agrupada si el volumen lo exige.
export async function projectStatusCounts() {
  const { data, error } = await (await createClient()).from("projects").select("status").limit(1000);
  if (error) throw new Error(`No se pudo contar proyectos (${error.code})`);
  return countByStatus(data ?? []);
}

export async function getProject(id: string) {
  const supabase = await createClient();
  const { data: project, error } = await supabase
    .from("projects").select("*, clients(id,name), quotes(id,title,revision)").eq("id", id).maybeSingle();
  if (error) throw new Error("No se pudo cargar el proyecto");
  if (!project) return null;
  const events = await supabase.from("project_events").select("*").eq("project_id", id).order("created_at", { ascending: false });
  if (events.error) throw new Error("No se pudo cargar el proyecto");
  return { project, events: events.data ?? [] };
}

export async function getProjectIdForQuote(quoteId: string) {
  const { data } = await (await createClient()).from("projects").select("id").eq("quote_id", quoteId).maybeSingle();
  return data?.id ?? null;
}

export async function listClientProjects(clientId: string) {
  const { data } = await (await createClient())
    .from("projects").select("id,name,status,created_at").eq("client_id", clientId).order("created_at", { ascending: false });
  return data ?? [];
}
