import type { Metadata } from "next";
import { Bullets, ButtonLink, PageIntro, Section } from "@/components/ui/page";

export const metadata: Metadata = {
  title: "Software a medida",
  description: "Sistemas internos a medida para operar mejor.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <PageIntro title="Software a medida" lead="Sistemas internos para operar mejor cuando una planilla o una herramienta genérica ya no alcanza." />
      <Section title="Para quién">
        <Bullets items={["Negocios con un proceso propio que ninguna herramienta existente resuelve bien.", "Equipos que ya se quedaron cortos con planillas compartidas."]} />
      </Section>
      <Section title="Qué resolvemos">
        <Bullets items={["Paneles internos para registrar, buscar y dar seguimiento.", "Flujos con estados claros y responsables definidos.", "Acceso controlado por personas y roles.", "Datos ordenados en una base confiable."]} />
      </Section>
      <Section title="Qué entregamos">
        <Bullets items={["Definición del problema y del alcance por escrito.", "Desarrollo por etapas con avances visibles.", "Pruebas, puesta en marcha y acompañamiento inicial."]} />
      </Section>
      <Section title="Límites">
        <p>No siempre conviene construir a medida. Si una herramienta existente resuelve el problema, te la recomendamos. Un sistema a medida requiere mantención posterior, y lo conversamos desde el inicio.</p>
      </Section>
      <div className="mt-12"><ButtonLink href="/contacto">Conversar</ButtonLink></div>
    </main>
  );
}
