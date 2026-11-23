import { ScrollReveal } from "@/components/site/scroll-reveal";
import { ManifestoIllustration } from "./manifesto-illustration";

export function Manifesto() {
  return (
    <section id="nosotros" aria-labelledby="nosotros-title" className="relative isolate scroll-mt-24 bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "radial-gradient(ellipse 48% 50% at 76% 50%, rgb(93 75 224 / 4%), transparent)" }}
      />

      <div className="mx-auto grid max-w-329 gap-10 px-6 py-20 sm:gap-12 sm:px-10 sm:py-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-[clamp(48px,6vw,88px)] lg:px-12 lg:py-28">
        <ScrollReveal>
          <h2 id="nosotros-title" className="max-w-165 text-balance font-display text-[34px] leading-[1.12] font-semibold tracking-[-0.04em] sm:text-[44px] lg:text-[clamp(40px,3.7vw,54px)]">
            Un gran producto no se define por la cantidad de funciones.
          </h2>
          <p className="mt-5 max-w-122.5 text-pretty text-[18px] leading-normal text-muted sm:mt-6 sm:text-[21px]">
            Se define por lo sencillo que hace aquello que antes era difícil.
          </p>
        </ScrollReveal>

        <ScrollReveal delay={90} className="min-w-0">
          <ManifestoIllustration />
        </ScrollReveal>
      </div>
    </section>
  );
}
