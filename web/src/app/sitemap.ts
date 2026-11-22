import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const ROUTES = [
  "", "/servicios", "/servicios/desarrollo-web", "/servicios/automatizacion", "/servicios/software",
  "/proyectos", "/nosotros", "/contacto", "/privacidad", "/terminos",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((path) => ({ url: `${SITE_URL}${path}` }));
}
