// Ruta pública de una imagen del portafolio (bucket de lectura pública).
export function portfolioImageUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/portfolio/${path}`;
}
