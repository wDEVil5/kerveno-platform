import type { Metadata } from "next";
import { ButtonLink, PageIntro } from "@/components/ui/page";

export const metadata: Metadata = {
  title: "Trabajo",
  description: "Casos y proyectos de Kerveno.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <PageIntro title="Trabajo" />
      <p className="text-lg text-muted">
        Estamos construyendo nuestro portafolio. Preferimos mostrar solo trabajo real y con autorización de cada cliente,
        por eso todavía no publicamos casos.
      </p>
      <p className="mt-4 text-muted">Mientras tanto, cuéntanos qué necesitas y conversamos sobre cómo lo abordaríamos.</p>
      <div className="mt-8"><ButtonLink href="/contacto">Cuéntanos tu proyecto</ButtonLink></div>
    </main>
  );
}
