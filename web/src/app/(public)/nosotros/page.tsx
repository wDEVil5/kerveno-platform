import type { Metadata } from "next";
import { Bullets, ButtonLink, PageIntro, Section } from "@/components/ui/page";

export const metadata: Metadata = {
  title: "Nosotros",
  description: "Cómo trabajamos y qué principios guían lo que construimos.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <PageIntro title="Nosotros" lead="Construimos tecnología para que los negocios operen mejor. Esto es lo que nos importa al hacerlo." />
      <Section title="Principios">
        <Bullets items={[
          "Claridad: explicamos qué haremos, cómo y con qué límites, sin tecnicismos innecesarios.",
          "Honestidad: no prometemos plazos ni precios antes de conocer el alcance, y si algo no conviene, lo decimos.",
          "Simplicidad: preferimos la solución más simple que resuelva el problema de verdad.",
          "Seguridad y privacidad por defecto: tratamos los datos de las personas con el cuidado que esperaríamos para los nuestros.",
        ]} />
      </Section>
      <Section title="Método">
        <p>Descubrimos el problema, diseñamos el alcance y lo acordamos por escrito, construimos por etapas y acompañamos la puesta en marcha. Cada cambio de alcance queda registrado en una nueva versión de la cotización.</p>
      </Section>
      <div className="mt-12"><ButtonLink href="/contacto">Cuéntanos tu proyecto</ButtonLink></div>
    </main>
  );
}
