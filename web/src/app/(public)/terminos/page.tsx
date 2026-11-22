import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument, type DocumentSection } from "@/features/legal/document";

export const metadata: Metadata = {
  title: "Términos de uso",
  description: "Condiciones de uso del sitio web de Kerveno.",
};

const sections: readonly DocumentSection[] = [
  {
    id: "informacion-del-sitio",
    title: "Información del sitio",
    content: <p>El contenido de este sitio es informativo. No constituye una oferta ni una cotización. Toda propuesta comercial se entrega por escrito, con su alcance, valores y vigencia.</p>,
  },
  {
    id: "solicitudes",
    title: "Solicitudes",
    content: <p>Enviar el formulario de contacto no crea ninguna obligación para ti ni para Kerveno. El tratamiento de tus datos se explica en el <Link className="underline" href="/privacidad">aviso de privacidad</Link>.</p>,
  },
  {
    id: "propiedad-intelectual",
    title: "Propiedad intelectual",
    content: <p>Los textos, el diseño y la marca de este sitio pertenecen a Kerveno. No pueden copiarse ni reutilizarse sin autorización.</p>,
  },
  {
    id: "uso-adecuado",
    title: "Uso adecuado",
    content: <p>No debes usar el sitio para enviar contenido ilícito, intentar acceder a áreas privadas o afectar su funcionamiento.</p>,
  },
  {
    id: "cambios-y-ley-aplicable",
    title: "Cambios y ley aplicable",
    content: <p>Podemos actualizar estos términos; la versión vigente es la publicada aquí. Se rigen por las leyes de Chile.</p>,
  },
];

export default function Page() {
  return (
    <LegalDocument
      title="Términos de uso"
      lead="Condiciones para usar este sitio web."
      sections={sections}
      related={{ href: "/privacidad", label: "Ver aviso de privacidad" }}
    />
  );
}
