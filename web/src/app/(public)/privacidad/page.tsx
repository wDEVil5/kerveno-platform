import type { Metadata } from "next";
import Link from "next/link";
import { POLICY_UPDATED, POLICY_VERSION } from "@/features/legal/policy";
import { LegalBullets, LegalDocument, type DocumentSection } from "@/features/legal/document";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
  description: "Cómo Kerveno trata los datos personales que recibe por este sitio.",
};

const sections: readonly DocumentSection[] = [
  {
    id: "responsable",
    title: "Quién es responsable",
    content: <p>Kerveno es responsable del tratamiento de los datos personales que recibe a través de este sitio.</p>,
  },
  {
    id: "datos-que-recibimos",
    title: "Qué datos recibimos",
    content: (
      <>
        <p>Solo los que tú nos envías en el formulario de contacto:</p>
        <LegalBullets items={[
          "Nombre y correo de contacto.",
          "Teléfono y empresa, si decides indicarlos.",
          "La descripción de lo que necesitas, lo que quieres lograr, un plazo y un presupuesto orientativos, si decides indicarlos.",
        ]} />
        <p>No te pedimos RUT ni datos financieros para un primer contacto.</p>
        <p>Para limitar el abuso del formulario guardamos temporalmente un código derivado de tu conexión (no tu dirección IP en claro). Se elimina automáticamente en pocas horas.</p>
      </>
    ),
  },
  {
    id: "uso-de-los-datos",
    title: "Para qué los usamos",
    content: (
      <>
        <LegalBullets items={[
          "Responder tu solicitud y evaluar cómo podemos ayudarte. Esta autorización es obligatoria para enviar el formulario.",
          "Enviarte novedades de Kerveno, solo si marcas la casilla aparte. Es opcional y puedes retirarla cuando quieras.",
        ]} />
        <p>No vendemos tus datos ni los usamos para publicidad de terceros.</p>
      </>
    ),
  },
  {
    id: "proveedores",
    title: "Con quién los compartimos",
    content: <p>Con los proveedores de infraestructura que usamos para operar el sitio y guardar la información (alojamiento y base de datos), que tratan los datos solo para prestarnos ese servicio.</p>,
  },
  {
    id: "conservacion",
    title: "Cuánto tiempo los conservamos",
    content: <p>Solo el tiempo necesario para atender tu solicitud y, si trabajamos juntos, la relación comercial. Puedes pedir que eliminemos tus datos en cualquier momento.</p>,
  },
  {
    id: "tus-derechos",
    title: "Tus derechos",
    content: (
      <>
        <p>Puedes pedirnos acceso a tus datos, que los corrijamos o eliminemos, y oponerte a su uso, conforme a la normativa chilena de protección de datos personales.</p>
        <p>
          {CONTACT_EMAIL
            ? <>Escríbenos a <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</>
            : <>Escríbenos a través del <Link className="underline" href="/contacto">formulario de contacto</Link> indicando que se trata de una solicitud de privacidad.</>}
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    content: <p>Este sitio no usa cookies de seguimiento ni de publicidad. El panel interno del equipo usa cookies de sesión estrictamente necesarias para iniciar sesión.</p>,
  },
  {
    id: "cambios",
    title: "Cambios",
    content: <p>Si modificamos este aviso, actualizaremos la fecha y la versión indicadas arriba.</p>,
  },
];

export default function Page() {
  return (
    <LegalDocument
      title="Aviso de privacidad"
      lead={`Última actualización: ${POLICY_UPDATED} · versión ${POLICY_VERSION}`}
      sections={sections}
      related={{ href: "/terminos", label: "Ver términos de uso" }}
    />
  );
}
