import { ScrollReveal } from "@/components/site/scroll-reveal";

const PRINCIPLES = [
  ["Claridad primero", "Interfaces que ayudan a tomar decisiones."],
  ["Ingeniería sostenible", "Software que puede crecer sin perder orden."],
  ["Diseño que importa", "Cada detalle existe por una razón."],
] as const;

export function Manifesto() {
  return (
    <section id="nosotros" aria-labelledby="nosotros-title" className="relative isolate scroll-mt-24 bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "radial-gradient(ellipse 48% 50% at 76% 50%, rgb(93 75 224 / 4%), transparent)" }}
      />

      <div className="mx-auto grid max-w-[1316px] gap-10 px-6 py-20 sm:gap-12 sm:px-10 sm:py-24 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)] lg:items-center lg:gap-[clamp(56px,8vw,112px)] lg:px-12 lg:py-28">
        <ScrollReveal>
          <h2 id="nosotros-title" className="max-w-[660px] text-balance font-display text-[34px] leading-[1.12] font-semibold tracking-[-0.04em] sm:text-[44px] lg:text-[clamp(40px,3.7vw,54px)]">
            Un gran producto no se define por la cantidad de funciones.
          </h2>
          <p className="mt-5 max-w-[490px] text-pretty text-[18px] leading-[1.5] text-muted sm:mt-6 sm:text-[21px]">
            Se define por lo sencillo que hace aquello que antes era difícil.
          </p>
        </ScrollReveal>

        <ScrollReveal delay={90}>
          <ul role="list" className="divide-y divide-border border-y border-border">
            {PRINCIPLES.map(([title, description]) => (
              <li key={title} className="py-5 sm:py-6">
                <h3 className="font-display text-[20px] leading-tight font-semibold tracking-[-0.02em] sm:text-[23px]">{title}</h3>
                <p className="mt-1.5 text-pretty text-[15px] leading-relaxed text-muted sm:text-[16px]">{description}</p>
              </li>
            ))}
          </ul>
        </ScrollReveal>
      </div>
    </section>
  );
}
