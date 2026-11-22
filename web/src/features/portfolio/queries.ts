import "server-only";
import { createClient } from "@/lib/supabase/server";

export async function listPortfolio() {
  const { data, error } = await (await createClient())
    .from("portfolio_projects").select("id,name,summary,kind,status,categories,image_path,sort_order,updated_at")
    .order("sort_order").order("created_at", { ascending: false }).limit(200);
  if (error) throw new Error(`No se pudo listar el portafolio (${error.code})`);
  return data ?? [];
}

export async function getPortfolioProject(id: string) {
  const { data, error } = await (await createClient()).from("portfolio_projects").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error("No se pudo cargar el proyecto");
  return data;
}
