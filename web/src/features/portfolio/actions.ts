"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import sharp from "sharp";
import { requireAdmin } from "@/features/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { validatePortfolio } from "./validation";

export type PortfolioActionState = { message?: string; errors?: Record<string, string>; values?: Record<string, string>; categories?: string[] };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_UPLOAD = 5 * 1024 * 1024;
const BUCKET = "portfolio";

// Reduce la imagen a WebP de hasta 1600 px para que el sitio cargue liviano sea cual sea el archivo original.
async function optimize(file: File) {
  if (file.size > MAX_UPLOAD) throw new Error("La imagen supera los 5 MB.");
  try {
    return await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 })
      .rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 }).toBuffer();
  } catch {
    throw new Error("No se pudo leer la imagen. Usa un archivo JPG, PNG o WebP.");
  }
}

const removeFile = (path: string | null | undefined) => path ? createAdminClient().storage.from(BUCKET).remove([path]) : Promise.resolve();

export async function savePortfolioAction(_prev: PortfolioActionState, fd: FormData): Promise<PortfolioActionState> {
  await requireAdmin();
  const raw: Record<string, string> = {};
  for (const [k, val] of fd.entries()) if (typeof val === "string") raw[k] = val;
  const categories = fd.getAll("categories").map(String);
  const id = UUID.test(raw.id ?? "") ? raw.id : randomUUID();
  const currentPath = raw.current_image || null;
  const file = fd.get("image");
  const upload = file instanceof File && file.size > 0 ? file : null;
  const fail = (message: string, errors?: Record<string, string>): PortfolioActionState => ({ message, errors, values: raw, categories });

  const parsed = validatePortfolio(raw, categories, !!(upload || currentPath));
  if (!parsed.ok) return fail("Revisa los campos marcados.", parsed.errors);

  let newPath: string | null = null;
  if (upload) {
    try {
      const body = await optimize(upload);
      newPath = `${id}/${randomUUID()}.webp`;
      const { error } = await createAdminClient().storage.from(BUCKET).upload(newPath, body, { contentType: "image/webp" });
      if (error) { console.error("subida de portafolio falló", error.message); return fail("No se pudo subir la imagen. Inténtalo de nuevo."); }
    } catch (e) {
      return fail(e instanceof Error ? e.message : "No se pudo procesar la imagen.", { image: "Imagen no válida." });
    }
  }

  const d = parsed.data;
  const { error } = await (await createClient()).rpc("save_portfolio_project", {
    p_id: id, p_name: d.name, p_summary: d.summary, p_category_label: d.category_label, p_categories: d.categories,
    p_kind: d.kind, p_client_name: d.client_name ?? null, p_year: d.year ?? null, p_challenge: d.challenge,
    p_solution: d.solution, p_outcome: d.outcome ?? null, p_website_url: d.website_url ?? null,
    p_image_path: newPath ?? currentPath ?? null, p_image_alt: d.image_alt, p_tone: d.tone,
    p_authorized: d.authorized, p_status: d.status, p_sort_order: d.sort_order,
  });
  if (error) {
    console.error("save_portfolio_project falló", error.code);
    await removeFile(newPath);
    return fail("No se pudo guardar el proyecto. Inténtalo de nuevo.");
  }

  if (newPath && currentPath) await removeFile(currentPath);
  updateTag("portfolio");
  redirect("/admin/portafolio");
}

export async function setPortfolioVisibilityAction(visible: boolean): Promise<void> {
  await requireAdmin();
  const { error } = await (await createClient()).rpc("set_portfolio_visibility", { p_visible: visible === true });
  if (error) {
    console.error("set_portfolio_visibility falló", error.code);
    redirect("/admin/portafolio?error=visibilidad");
  }
  updateTag("portfolio");
  redirect("/admin/portafolio");
}

export async function deletePortfolioAction(id: string): Promise<void> {
  await requireAdmin();
  if (!UUID.test(id)) redirect("/admin/portafolio");
  const { data, error } = await (await createClient()).rpc("delete_portfolio_project", { p_id: id });
  if (error) {
    console.error("delete_portfolio_project falló", error.code);
    redirect(`/admin/portafolio/${id}`);
  }
  await removeFile(data);
  updateTag("portfolio");
  redirect("/admin/portafolio");
}
