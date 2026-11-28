import type { MetadataRoute } from "next";
import { getPublicPortfolio } from "@/features/projects/portfolio";
import { SITE_URL } from "@/lib/site";

const ROUTES = [
  "", "/servicios", "/servicios/desarrollo-web", "/servicios/automatizacion", "/servicios/software",
  "/proyectos", "/nosotros", "/contacto", "/privacidad", "/terminos",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const showProjects = (await getPublicPortfolio()).length > 0;
  return ROUTES.filter((path) => showProjects || path !== "/proyectos").map((path) => ({ url: `${SITE_URL}${path}` }));
}
