export const PORTFOLIO_CATEGORIES = [
  ["web", "Desarrollo web"],
  ["software", "Software"],
  ["diseno", "Diseño"],
  ["automatizacion", "Automatización"],
] as const;

export type PortfolioInput = {
  name: string;
  summary: string;
  category_label: string;
  categories: string[];
  kind: "client" | "concept" | "own";
  client_name: string | null;
  year: number | null;
  challenge: string;
  solution: string;
  outcome: string | null;
  website_url: string | null;
  image_alt: string;
  tone: "light" | "dark";
  authorized: boolean;
  status: "borrador" | "publicado";
  sort_order: number;
};

type Result = { ok: true; data: PortfolioInput } | { ok: false; errors: Record<string, string> };

const MAX = { name: 120, summary: 240, label: 80, client: 120, text: 1200, alt: 200, url: 300 };

export function validatePortfolio(raw: Record<string, string>, categories: string[], hasImage: boolean): Result {
  const v = (k: string) => (raw[k] ?? "").trim();
  const errors: Record<string, string> = {};
  const long = (k: string, max: number, label: string) => { if (v(k).length > max) errors[k] = `${label} admite hasta ${max} caracteres.`; };

  if (!v("name")) errors.name = "Indica el nombre del proyecto.";
  long("name", MAX.name, "El nombre");
  if (!v("summary")) errors.summary = "Escribe un resumen breve.";
  long("summary", MAX.summary, "El resumen");
  long("category_label", MAX.label, "La etiqueta");
  long("client_name", MAX.client, "El cliente");
  long("challenge", MAX.text, "El desafío");
  long("solution", MAX.text, "La solución");
  long("outcome", MAX.text, "El resultado");
  long("image_alt", MAX.alt, "La descripción de la imagen");

  const valid = PORTFOLIO_CATEGORIES.map(([k]) => k) as string[];
  if (categories.some((c) => !valid.includes(c))) errors.categories = "Categoría no válida.";

  const rawKind = v("kind");
  const kind = rawKind === "client" || rawKind === "own" ? rawKind : "concept";
  const status = v("status") === "publicado" ? "publicado" : "borrador";
  const tone = v("tone") === "dark" ? "dark" : "light";

  let year: number | null = null;
  if (v("year")) {
    year = Number(v("year"));
    if (!Number.isInteger(year) || year < 2000 || year > 2100) errors.year = "Indica un año válido.";
  }

  const url = v("website_url");
  if (url && (url.length > MAX.url || !/^https:\/\/[^\s]+$/.test(url))) errors.website_url = "Debe empezar con https://.";

  const sort = v("sort_order") ? Number(v("sort_order")) : 0;
  if (!Number.isInteger(sort) || Math.abs(sort) > 9999) errors.sort_order = "Indica un número entero.";

  const authorized = raw.authorized === "on";
  if (status === "publicado") {
    if (!hasImage) errors.image = "Sube una imagen para publicar.";
    if (kind === "client" && !authorized) errors.authorized = "Confirma la autorización del cliente para publicar un caso real.";
  }

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: {
      name: v("name"), summary: v("summary"), category_label: v("category_label"), categories, kind,
      client_name: kind === "client" ? v("client_name") || null : null, year,
      challenge: v("challenge"), solution: v("solution"), outcome: v("outcome") || null,
      website_url: url || null, image_alt: v("image_alt"), tone, authorized, status, sort_order: sort,
    },
  };
}
