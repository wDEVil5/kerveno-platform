import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { portfolioImageUrl } from "@/features/portfolio/image";
import { createAdminClient } from "@/lib/supabase/admin";

export type PortfolioCategory = "web" | "software" | "diseno" | "automatizacion";

export type PortfolioArtwork = {
  src: string;
  alt: string;
  tone?: "light" | "dark";
};

type PortfolioEntry = {
  id: string;
  name: string;
  summary: string;
  categoryLabel: string;
  categories: readonly PortfolioCategory[];
  artwork: PortfolioArtwork;
  challenge: string;
  solution: string;
};

type PortfolioConcept = PortfolioEntry & { kind: "concept" };

type PortfolioWork = PortfolioEntry & {
  year?: number;
  outcome?: string;
  website?: `https://${string}`;
};

type PortfolioCase = PortfolioWork & { kind: "client"; client?: string };
type PortfolioOwn = PortfolioWork & { kind: "own" };

export type PortfolioProject = PortfolioConcept | PortfolioCase | PortfolioOwn;

type PublishedRow = {
  id: string; name: string; summary: string; category_label: string; categories: PortfolioCategory[];
  kind: "client" | "concept" | "own"; client_name: string | null; year: number | null; challenge: string; solution: string;
  outcome: string | null; website_url: string | null; image_path: string; image_alt: string; tone: "light" | "dark";
};

// Solo se leen proyectos publicados (con imagen, y con autorización si son casos reales: lo exige la base de datos)
// y solo si la sección está activada en el panel. Ante un fallo la sección se oculta y se reintenta pronto:
// «minutes» y no «seconds», que sacaría las páginas públicas del prerender y rompería el build.
async function fetchPublished(): Promise<PublishedRow[]> {
  "use cache";
  cacheTag("portfolio");
  try {
    const db = createAdminClient();
    const settings = await db.from("site_settings").select("show_portfolio").single();
    if (settings.error) throw new Error(settings.error.code);
    if (!settings.data.show_portfolio) { cacheLife("hours"); return []; }
    const { data, error } = await db.from("portfolio_projects")
      .select("id,name,summary,category_label,categories,kind,client_name,year,challenge,solution,outcome,website_url,image_path,image_alt,tone")
      .eq("status", "publicado").order("sort_order").order("published_at", { ascending: false });
    if (error) throw new Error(error.code);
    cacheLife("hours");
    return (data ?? []) as PublishedRow[];
  } catch (e) {
    console.error("portafolio no disponible", e instanceof Error ? e.message : "error");
    cacheLife("minutes");
    return [];
  }
}

function toProject(r: PublishedRow): PortfolioProject {
  const base = {
    id: r.id, name: r.name, summary: r.summary, categoryLabel: r.category_label, categories: r.categories,
    artwork: { src: portfolioImageUrl(r.image_path), alt: r.image_alt || r.name, tone: r.tone },
    challenge: r.challenge, solution: r.solution,
  };
  if (r.kind === "concept") return { ...base, kind: "concept" };
  const work = { ...base, year: r.year ?? undefined, outcome: r.outcome ?? undefined, website: (r.website_url ?? undefined) as `https://${string}` | undefined };
  return r.kind === "own"
    ? { ...work, kind: "own" }
    : { ...work, kind: "client", client: r.client_name ?? undefined };
}

// Lista vacía = la sección no existe en el sitio (menú, pie, portada, /proyectos y sitemap).
export async function getPublicPortfolio(): Promise<readonly PortfolioProject[]> {
  // Sin credenciales (por ejemplo, un build de CI) no hay nada que mostrar.
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) return [];
  return (await fetchPublished()).map(toProject);
}
