import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro, Section } from "@/components/ui/page";

export const metadata: Metadata = {
  title: "Términos de uso",
  description: "Condiciones de uso del sitio web de Kerveno.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <PageIntro title="Términos de uso" lead="Condiciones para usar este sitio web." />
      <Section title="Información del sitio">
        <p>El contenido de este sitio es informativo. No constituye una oferta ni una cotización. Toda propuesta comercial se entrega por escrito, con su alcance, valores y vigencia.</p>
      </Section>
      <Section title="Solicitudes">
        <p>Enviar el formulario de contacto no crea ninguna obligación para ti ni para Kerveno. El tratamiento de tus datos se explica en el <Link className="underline" href="/privacidad">aviso de privacidad</Link>.</p>
      </Section>
      <Section title="Propiedad intelectual">
        <p>Los textos, el diseño y la marca de este sitio pertenecen a Kerveno. No pueden copiarse ni reutilizarse sin autorización.</p>
      </Section>
      <Section title="Uso adecuado">
        <p>No debes usar el sitio para enviar contenido ilícito, intentar acceder a áreas privadas o afectar su funcionamiento.</p>
      </Section>
      <Section title="Cambios y ley aplicable">
        <p>Podemos actualizar estos términos; la versión vigente es la publicada aquí. Se rigen por las leyes de Chile.</p>
      </Section>
    </main>
  );
}
