import type { Metadata } from "next";
import { Bullets, ButtonLink, PageIntro, Section } from "@/components/ui/page";

export const metadata: Metadata = {
  title: "Automatización",
  description: "Automatización de procesos manuales y repetitivos.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <PageIntro title="Automatización" lead="Menos tareas repetitivas: conectamos tus herramientas y ordenamos los procesos que hoy haces a mano." />
      <Section title="Para quién">
        <Bullets items={["Equipos que copian datos entre planillas, correos y sistemas.", "Negocios que quieren avisos, registros o reportes sin depender de que alguien se acuerde."]} />
      </Section>
      <Section title="Qué resolvemos">
        <Bullets items={["Traspaso automático de datos entre las herramientas que ya usas.", "Avisos y recordatorios cuando ocurre algo importante.", "Reportes periódicos sin armarlos a mano.", "Formularios que dejan registro ordenado en vez de correos sueltos."]} />
      </Section>
      <Section title="Qué entregamos">
        <Bullets items={["Levantamiento del proceso actual y de dónde se pierde tiempo.", "Automatización implementada y probada con tus datos reales.", "Documentación breve de cómo funciona y qué hacer si falla."]} />
      </Section>
      <Section title="Límites">
        <p>Antes de construir evaluamos si automatizar tiene sentido. Si no lo tiene, te lo decimos. No automatizamos decisiones que requieren criterio humano.</p>
      </Section>
      <div className="mt-12"><ButtonLink href="/contacto">Describir proceso</ButtonLink></div>
    </main>
  );
}
