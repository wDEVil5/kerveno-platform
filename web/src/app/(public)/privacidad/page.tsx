import type { Metadata } from "next";
import Link from "next/link";
import { POLICY_UPDATED, POLICY_VERSION } from "@/features/legal/policy";
import { LegalBullets, LegalDocument, type DocumentSection } from "@/features/legal/document";
import { CONTACT_EMAIL } from "@/lib/site";
import { AnalyticsPreferencesButton } from "@/features/analytics/analytics-consent";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
  description: "Cómo Kerveno trata los datos personales que recibe por este sitio.",
};

// Cubre lo que pide el art. 14 ter de la Ley 21.719. Si cambias proveedores, datos o plazos, actualiza este texto y POLICY_VERSION.
const contact = CONTACT_EMAIL
  ? <>Escríbenos a <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></>
  : <>Escríbenos a través del <Link className="underline" href="/contacto">formulario de contacto</Link>, indicando que se trata de una solicitud de privacidad</>;

const sections: readonly DocumentSection[] = [
  {
    id: "responsable",
    title: "Quién es responsable",
    content: (
      <>
        <p>Kerveno, desde Chile, es responsable del tratamiento de los datos personales que recibe a través de este sitio.</p>
        <p>{contact}.</p>
      </>
    ),
  },
  {
    id: "datos-que-recibimos",
    title: "Qué datos recibimos",
    content: (
      <>
        <p>Tratamos datos de las personas que nos escriben por este sitio o por correo. Nos los entregas tú; no los obtenemos de otras fuentes.</p>
        <LegalBullets items={[
          "Nombre y correo de contacto.",
          "Teléfono y empresa, si decides indicarlos.",
          "La descripción de lo que necesitas, lo que quieres lograr, un plazo y un presupuesto orientativos, si decides indicarlos.",
          "Tus autorizaciones, con su fecha y la versión de este aviso.",
        ]} />
        <p>No te pedimos RUT ni datos financieros para un primer contacto.</p>
        <p>Para limitar el abuso del formulario guardamos temporalmente un código derivado de tu conexión (no tu dirección IP en claro). Se elimina automáticamente en pocas horas. Además, los proveedores que alojan el sitio pueden mantener registros técnicos de las visitas, como la dirección IP.</p>
      </>
    ),
  },
  {
    id: "uso-de-los-datos",
    title: "Para qué los usamos",
    content: (
      <>
        <LegalBullets items={[
          "Responder tu solicitud, evaluar cómo podemos ayudarte y confirmarte por correo que la recibimos. Se basa en tu consentimiento, obligatorio para enviar el formulario.",
          "Enviarte novedades de Kerveno, solo si marcas la casilla aparte. Es opcional y se basa en ese consentimiento.",
          "Proteger el formulario contra el abuso y mantener la seguridad del sitio, por nuestro interés legítimo en que funcione correctamente.",
        ]} />
        <p>Puedes retirar tu consentimiento en cualquier momento. Eso no afecta lo hecho antes de retirarlo.</p>
        <p>No vendemos tus datos ni los usamos para publicidad de terceros. No tomamos decisiones automatizadas sobre ti ni elaboramos perfiles.</p>
      </>
    ),
  },
  {
    id: "proveedores",
    title: "Con quién los compartimos",
    content: (
      <>
        <p>Usamos proveedores que tratan datos para prestarnos un servicio:</p>
        <LegalBullets items={[
          "Supabase: base de datos y acceso del equipo, en servidores ubicados en América.",
          "Vercel: alojamiento del sitio.",
          "Brevo: envío de correos. Recibe tu nombre y, para confirmarte la recepción, tu correo. Puede registrar si un mensaje se entregó, se abrió o se hizo clic en sus enlaces.",
          "Cloudflare: administración del dominio y reenvío de los correos que nos envías.",
          "Google (Gmail): casilla donde el equipo recibe avisos y correos.",
          "Google Analytics, mediante Google Tag Manager: estadísticas de uso del sitio, solo si aceptas las cookies de analítica.",
        ]} />
        <p>Son empresas extranjeras y pueden tratar datos fuera de Chile. No afirmamos que todos esos países ofrezcan un nivel de protección equivalente al chileno; cada proveedor trata los datos según sus propias condiciones de protección de datos.</p>
      </>
    ),
  },
  {
    id: "conservacion",
    title: "Cuánto tiempo los conservamos",
    content: (
      <>
        <p>Si tu solicitud no termina en un trabajo en conjunto, eliminamos tus datos a más tardar 12 meses después del último contacto.</p>
        <p>Si trabajamos juntos, los conservamos mientras dure la relación y, después, solo durante los plazos que exija la ley. Puedes pedir que los eliminemos antes.</p>
      </>
    ),
  },
  {
    id: "seguridad",
    title: "Cómo los protegemos",
    content: <p>El sitio usa conexiones cifradas (HTTPS). Las solicitudes solo se ven en un panel privado, con inicio de sesión y reglas de acceso en la base de datos, y las claves con privilegios se mantienen en el servidor.</p>,
  },
  {
    id: "tus-derechos",
    title: "Tus derechos",
    content: (
      <>
        <p>Puedes pedirnos acceso a tus datos, que los corrijamos o eliminemos, oponerte a su uso y solicitar su portabilidad, conforme a la normativa chilena de protección de datos personales.</p>
        <p>{contact}.</p>
        <p>Cuando la Ley 21.719 esté vigente, si rechazamos tu solicitud o no la respondemos oportunamente, podrás reclamar ante la Agencia de Protección de Datos Personales.</p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    content: (
      <>
        <p>Con tu autorización, Google Analytics utiliza cookies y tecnologías similares para medir visitas y uso del sitio. La etiqueta no se carga si rechazas o no eliges las cookies de analítica. Google puede tratar información técnica de navegación, como páginas visitadas, identificadores en línea e información del dispositivo, según sus propias condiciones.</p>
        <p>El panel interno del equipo usa cookies de sesión estrictamente necesarias para iniciar sesión.</p>
        <p>Puedes cambiar tu decisión en cualquier momento desde este aviso:</p>
        <AnalyticsPreferencesButton />
      </>
    ),
  },
  {
    id: "cambios",
    title: "Cambios",
    content: <p>Si modificamos este aviso, actualizaremos la fecha y la versión indicadas al final de esta página.</p>,
  },
];

export default function Page() {
  return (
    <LegalDocument
      title="Aviso de privacidad"
      sections={sections}
      related={{ href: "/terminos", label: "Ver términos de uso" }}
      note={`Última actualización: ${POLICY_UPDATED} · versión ${POLICY_VERSION}`}
    />
  );
}
