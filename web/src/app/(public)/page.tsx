import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/page";

export const metadata: Metadata = {
  title: { absolute: "Kerveno · Tecnología bien diseñada. Negocios mejor preparados." },
  description: "Desarrollamos experiencias web, software y automatizaciones para resolver desafíos reales de tu empresa.",
};

const SERVICES = [
  { href: "/servicios/desarrollo-web", title: "Desarrollo web", text: "Sitios y aplicaciones web claros, rápidos y pensados para convertir visitas en conversaciones." },
  { href: "/servicios/automatizacion", title: "Automatización", text: "Menos tareas repetitivas: conectamos tus herramientas y ordenamos los procesos que hoy haces a mano." },
  { href: "/servicios/software", title: "Software a medida", text: "Sistemas internos para operar mejor cuando una planilla ya no alcanza." },
];

const STEPS = [
  ["Descubrir", "Entendemos tu negocio y el problema real antes de proponer nada."],
  ["Diseñar", "Definimos el alcance y la experiencia, y lo acordamos por escrito."],
  ["Construir", "Desarrollamos por etapas, mostrando avances y cuidando la calidad."],
  ["Entregar y acompañar", "Ponemos en marcha la solución y te acompañamos en los primeros pasos."],
];

const FAQ = [
  ["¿Cómo se cotiza?", "Primero conversamos y entendemos el alcance. Después enviamos una cotización por escrito, con partidas, supuestos y fecha de vigencia."],
  ["¿Cuánto demora un proyecto?", "Depende del alcance. No damos plazos antes de conocerlo: quedan definidos por escrito en la cotización."],
  ["¿Necesito tener todo definido para escribirles?", "No. Cuéntanos qué necesitas y qué quieres lograr; te ayudamos a ordenar el resto."],
];

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16">
      <section className="max-w-3xl">
        <h1 className="font-display text-4xl font-bold sm:text-6xl">Tecnología bien diseñada. Negocios mejor preparados.</h1>
        <p className="mt-5 text-lg text-muted">
          Desarrollamos experiencias web, software y automatizaciones para resolver desafíos reales de tu empresa.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/contacto">Cuéntanos tu proyecto</ButtonLink>
          <ButtonLink href="/servicios" secondary>Ver servicios</ButtonLink>
        </div>
      </section>

      <section className="mt-20" aria-labelledby="servicios">
        <h2 id="servicios" className="font-display text-3xl font-bold">Qué resolvemos</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-3">
          {SERVICES.map((s) => (
            <li key={s.href} className="rounded-kv-md border border-border bg-surface p-5">
              <h3 className="font-display text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-muted">{s.text}</p>
              <Link href={s.href} className="mt-4 inline-block text-sm underline">Conocer más</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-20" aria-labelledby="metodo">
        <h2 id="metodo" className="font-display text-3xl font-bold">Cómo trabajamos</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="rounded-kv-md border border-border p-5">
              <span className="text-sm text-muted">Paso {i + 1}</span>
              <h3 className="mt-1 font-display text-lg font-bold">{t}</h3>
              <p className="mt-2 text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-20" aria-labelledby="faq">
        <h2 id="faq" className="font-display text-3xl font-bold">Preguntas frecuentes</h2>
        <dl className="mt-6 flex max-w-3xl flex-col gap-5">
          {FAQ.map(([q, a]) => (
            <div key={q}>
              <dt className="font-medium">{q}</dt>
              <dd className="mt-1 text-muted">{a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-20 rounded-kv-lg border border-border bg-surface p-8">
        <h2 className="font-display text-2xl font-bold">¿Tienes algo en mente?</h2>
        <p className="mt-2 max-w-xl text-muted">Cuéntanos tu proyecto. Revisaremos la información y responderemos por el canal que indiques.</p>
        <div className="mt-5"><ButtonLink href="/contacto">Cuéntanos tu proyecto</ButtonLink></div>
      </section>
    </main>
  );
}
