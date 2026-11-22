import type { Metadata } from "next";
import Link from "next/link";
import { POLICY_UPDATED, POLICY_VERSION } from "@/features/legal/policy";
import { Bullets, PageIntro, Section } from "@/components/ui/page";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
  description: "Cómo Kerveno trata los datos personales que recibe por este sitio.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <PageIntro title="Aviso de privacidad" lead={`Última actualización: ${POLICY_UPDATED} · versión ${POLICY_VERSION}`} />

      <Section title="Quién es responsable">
        <p>Kerveno es responsable del tratamiento de los datos personales que recibe a través de este sitio.</p>
      </Section>

      <Section title="Qué datos recibimos">
        <p>Solo los que tú nos envías en el formulario de contacto:</p>
        <Bullets items={[
          "Nombre y correo de contacto.",
          "Teléfono y empresa, si decides indicarlos.",
          "La descripción de lo que necesitas, lo que quieres lograr, un plazo y un presupuesto orientativos, si decides indicarlos.",
        ]} />
        <p>No te pedimos RUT ni datos financieros para un primer contacto.</p>
        <p>Para limitar el abuso del formulario guardamos temporalmente un código derivado de tu conexión (no tu dirección IP en claro). Se elimina automáticamente en pocas horas.</p>
      </Section>

      <Section title="Para qué los usamos">
        <Bullets items={[
          "Responder tu solicitud y evaluar cómo podemos ayudarte. Esta autorización es obligatoria para enviar el formulario.",
          "Enviarte novedades de Kerveno, solo si marcas la casilla aparte. Es opcional y puedes retirarla cuando quieras.",
        ]} />
        <p>No vendemos tus datos ni los usamos para publicidad de terceros.</p>
      </Section>

      <Section title="Con quién los compartimos">
        <p>Con los proveedores de infraestructura que usamos para operar el sitio y guardar la información (alojamiento y base de datos), que tratan los datos solo para prestarnos ese servicio.</p>
      </Section>

      <Section title="Cuánto tiempo los conservamos">
        <p>Solo el tiempo necesario para atender tu solicitud y, si trabajamos juntos, la relación comercial. Puedes pedir que eliminemos tus datos en cualquier momento.</p>
      </Section>

      <Section title="Tus derechos">
        <p>Puedes pedirnos acceso a tus datos, que los corrijamos o eliminemos, y oponerte a su uso, conforme a la normativa chilena de protección de datos personales.</p>
        <p>
          {CONTACT_EMAIL
            ? <>Escríbenos a <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</>
            : <>Escríbenos a través del <Link className="underline" href="/contacto">formulario de contacto</Link> indicando que se trata de una solicitud de privacidad.</>}
        </p>
      </Section>

      <Section title="Cookies">
        <p>Este sitio no usa cookies de seguimiento ni de publicidad. El panel interno del equipo usa cookies de sesión estrictamente necesarias para iniciar sesión.</p>
      </Section>

      <Section title="Cambios">
        <p>Si modificamos este aviso, actualizaremos la fecha y la versión indicadas arriba.</p>
      </Section>
    </main>
  );
}
