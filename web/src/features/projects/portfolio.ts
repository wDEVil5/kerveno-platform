import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { portfolioImageUrl } from "@/features/portfolio/image";
import { createAdminClient } from "@/lib/supabase/admin";

export type PortfolioCategory = "web" | "software" | "diseno" | "automatizacion";

export type PortfolioArtwork = {
  src: string;
  alt: string;
  tone?: "light" | "dark";
  crop?: { sourceWidth: number; x: number; y: number; width: number; height: number };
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

type PortfolioCase = PortfolioEntry & {
  kind: "client";
  client?: string;
  year?: number;
  outcome?: string;
  website?: `https://${string}`;
};

export type PortfolioProject = PortfolioConcept | PortfolioCase;

const conceptCrop = { sourceWidth: 1536, y: 521, width: 638, height: 209 };
const concepts: readonly PortfolioConcept[] = [
  {
    id: "nexo",
    kind: "concept",
    name: "Nexo",
    summary: "Plataforma para conectar tareas, equipos y decisiones en un solo lugar.",
    categoryLabel: "Producto digital · Web app",
    categories: ["software"],
    artwork: {
      src: "/home/proj-visual.webp",
      alt: "Ilustración arquitectónica en tonos lavanda para Nexo.",
      crop: { ...conceptCrop, x: 111 },
    },
    challenge: "Tareas y decisiones repartidas entre conversaciones y documentos.",
    solution: "Un espacio común para organizar proyectos, responsables y avances.",
  },
  {
    id: "forma",
    kind: "concept",
    name: "Forma",
    summary: "Sitio para un estudio creativo: narrativa clara, identidad propia y una experiencia cuidada.",
    categoryLabel: "Diseño web · Desarrollo",
    categories: ["web", "diseno"],
    artwork: {
      src: "/home/proj-visual.webp",
      alt: "Horizonte oscuro con un arco de luz violeta para Forma.",
      tone: "dark",
      crop: { ...conceptCrop, x: 796 },
    },
    challenge: "Comunicar la identidad del estudio y presentar sus proyectos con claridad.",
    solution: "Un sitio editorial con narrativa visual y un recorrido de contacto directo.",
  },
];

type PublishedRow = {
  id: string; name: string; summary: string; category_label: string; categories: PortfolioCategory[];
  kind: "client" | "concept"; client_name: string | null; year: number | null; challenge: string; solution: string;
  outcome: string | null; website_url: string | null; image_path: string; image_alt: string; tone: "light" | "dark";
};

// Solo se leen proyectos publicados (con imagen, y con autorización si son casos reales: lo exige la base de datos).
// Un fallo no debe romper la página ni quedar en caché mucho rato: se devuelve null y la caché dura segundos.
async function fetchPublished(): Promise<PublishedRow[] | null> {
  "use cache";
  cacheTag("portfolio");
  try {
    const { data, error } = await createAdminClient().from("portfolio_projects")
      .select("id,name,summary,category_label,categories,kind,client_name,year,challenge,solution,outcome,website_url,image_path,image_alt,tone")
      .eq("status", "publicado").order("sort_order").order("published_at", { ascending: false });
    if (error) throw new Error(error.code);
    cacheLife("hours");
    return (data ?? []) as PublishedRow[];
  } catch (e) {
    console.error("portafolio no disponible", e instanceof Error ? e.message : "error");
    cacheLife("seconds");
    return null;
  }
}

function toProject(r: PublishedRow): PortfolioProject {
  const base = {
    id: r.id, name: r.name, summary: r.summary, categoryLabel: r.category_label, categories: r.categories,
    artwork: { src: portfolioImageUrl(r.image_path), alt: r.image_alt || r.name, tone: r.tone },
    challenge: r.challenge, solution: r.solution,
  };
  return r.kind === "concept"
    ? { ...base, kind: "concept" }
    : { ...base, kind: "client", client: r.client_name ?? undefined, year: r.year ?? undefined, outcome: r.outcome ?? undefined, website: (r.website_url ?? undefined) as `https://${string}` | undefined };
}

export async function getPublicPortfolio(): Promise<readonly PortfolioProject[]> {
  // Sin credenciales (por ejemplo, un build de CI) o sin proyectos publicados, se muestran los conceptos de ejemplo.
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) return concepts;
  const rows = await fetchPublished();
  return rows && rows.length > 0 ? rows.map(toProject) : concepts;
}
