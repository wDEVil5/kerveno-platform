import type { Metadata } from "next";
import { Bullets, ButtonLink, PageIntro, Section } from "@/components/ui/page";

export const metadata: Metadata = {
  title: "Desarrollo web",
  description: "Sitios y aplicaciones web claros, rápidos y accesibles.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <PageIntro title="Desarrollo web" lead="Sitios y aplicaciones web claros, rápidos y pensados para que quien te visita entienda qué haces y pueda escribirte." />
      <Section title="Para quién">
        <Bullets items={["Negocios que necesitan presencia web clara o quieren renovar un sitio que ya no los representa.", "Equipos que reciben consultas dispersas y quieren ordenarlas en un solo lugar."]} />
      </Section>
      <Section title="Qué resolvemos">
        <Bullets items={["Explicar la oferta de forma simple, sin tecnicismos.", "Formularios que llegan a una persona y no se pierden.", "Un sitio rápido, accesible y que se ve bien en el celular.", "Una base técnica ordenada, con SEO técnico básico."]} />
      </Section>
      <Section title="Qué entregamos">
        <Bullets items={["Diseño de las pantallas clave.", "Desarrollo responsive (celular, tablet y escritorio).", "Formulario de contacto con validación y protección contra spam.", "Puesta en línea y traspaso."]} />
      </Section>
      <Section title="Límites">
        <p>Redacción extensa de contenidos, fotografía y gestión de campañas publicitarias no están incluidas salvo que se acuerde por escrito en la cotización.</p>
      </Section>
      <div className="mt-12"><ButtonLink href="/contacto">Cotizar web</ButtonLink></div>
    </main>
  );
}
