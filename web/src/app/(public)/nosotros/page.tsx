import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink, PageFrame, PageIntro } from "@/components/ui/page";

export const metadata: Metadata = {
  title: "Nosotros",
  description: "Cómo trabajamos y qué principios guían lo que construimos.",
};

const PRINCIPLES = [
  ["Claridad", "Explicamos qué haremos, cómo lo haremos y hasta dónde llega el alcance, en un lenguaje que tu equipo pueda seguir."],
  ["Honestidad", "Conocemos el alcance antes de estimar plazos o precios. Te decimos desde el inicio si conviene un camino distinto."],
  ["Simplicidad", "Buscamos la solución más sencilla que resuelva el problema en tu operación."],
  ["Seguridad y privacidad", "Tratamos los datos de las personas con el cuidado que esperaríamos para los nuestros."],
] as const;

const METHOD = [
  ["Descubrimos", "Revisamos cómo trabaja tu equipo y decidimos juntos qué resolver primero."],
  ["Diseñamos", "Definimos las pantallas o el flujo principal y dejamos el alcance por escrito."],
  ["Construimos", "Revisas avances por etapas y podemos ajustar antes de la entrega."],
  ["Acompañamos", "Probamos la solución contigo y apoyamos a tu equipo en la puesta en marcha."],
] as const;

export default function Page() {
  return (
    <PageFrame>
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-[clamp(48px,6vw,92px)]">
        <div>
          <p className="mb-4 text-[14px] font-semibold text-iris">Nosotros</p>
          <PageIntro title="Tecnología para trabajar mejor." lead="Diseñamos y desarrollamos soluciones digitales para negocios que quieren operar con más claridad.">
            <ButtonLink href="#como-trabajamos" secondary>Conoce nuestro proceso <span aria-hidden="true">↓</span></ButtonLink>
          </PageIntro>
        </div>
        <div className="relative isolate grid min-h-54 place-items-center overflow-hidden rounded-[26px] border border-border bg-surface sm:min-h-70">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10"
            style={{
              background: [
                "linear-gradient(135deg, transparent calc(50% - .5px), rgb(93 75 224 / 10%) 50%, transparent calc(50% + .5px))",
                "linear-gradient(45deg, transparent calc(50% - .5px), rgb(93 75 224 / 10%) 50%, transparent calc(50% + .5px))",
                "radial-gradient(ellipse at center, rgb(93 75 224 / 14%), transparent 70%)",
              ].join(", "),
            }}
          />
          <Image src="/home/hero-isotipo.svg" alt="" width={104} height={104} className="h-auto w-21 sm:w-26" />
        </div>
      </div>

      <section aria-labelledby="about-principles" className="mt-14 grid items-start gap-6 border-t border-border pt-9 sm:mt-20 sm:pt-12 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-12">
        <h2 id="about-principles" className="font-display text-[clamp(1.9rem,4vw,3rem)] leading-tight font-semibold tracking-[-0.04em]">Qué guía nuestro trabajo</h2>
        <dl className="divide-y divide-border border-y border-border">
          {PRINCIPLES.map(([title, text]) => (
            <div key={title} className="grid gap-2 py-5 sm:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)] sm:gap-6 sm:py-6">
              <dt className="font-display text-[19px] leading-tight font-semibold tracking-[-0.015em]">{title}</dt>
              <dd className="max-w-[53ch] text-[16px] leading-relaxed text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="como-trabajamos" aria-labelledby="about-method" className="mt-14 scroll-mt-28 border-t border-border pt-8 sm:mt-20 sm:pt-10">
        <h2 id="about-method" className="font-display text-[clamp(1.9rem,4vw,3rem)] leading-tight font-semibold tracking-[-0.04em]">Cómo trabajamos contigo</h2>
        <ol role="list" className="mt-7 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {METHOD.map(([title, text]) => (
            <li key={title} className="relative border-t border-iris-soft/50 pt-5">
              <span aria-hidden="true" className="absolute -top-1 left-0 size-2 rounded-full bg-iris" />
              <h3 className="font-display text-[20px] font-semibold">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-7 max-w-[64ch] text-[15px] leading-relaxed text-muted">Cada cambio de alcance queda registrado en una nueva versión de la cotización.</p>
      </section>

      <div className="mt-8">
        <ButtonLink href="/contacto">Cuéntanos tu proyecto <span aria-hidden="true" className="kv-arrow kv-arrow-ne">↗</span></ButtonLink>
      </div>
    </PageFrame>
  );
}
