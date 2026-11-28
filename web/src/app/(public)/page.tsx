import type { Metadata } from "next";
import { Contact } from "@/features/home/contact";
import { Expertise } from "@/features/home/expertise";
import { Faq } from "@/features/home/faq";
import { Hero } from "@/features/home/hero";
import { Industries } from "@/features/home/industries";
import { Manifesto } from "@/features/home/manifesto";
import { Process } from "@/features/home/process";
import { Projects } from "@/features/home/projects";
import { Tech } from "@/features/home/tech";
import { getPublicPortfolio } from "@/features/projects/portfolio";

const servicesBlendHeight = "clamp(112px, 16svh, 176px)";
const homeProjectLimit = 4;

export const metadata: Metadata = {
  title: { absolute: "Kerveno · Soluciones digitales que hacen crecer tu negocio" },
  description: "Diseño, desarrollo y tecnología a medida para convertir ideas en productos reales: desarrollo web, software a medida y automatización de procesos.",
};

export default async function Page() {
  const portfolio = await getPublicPortfolio();

  return (
    <main>
      <div className="relative isolate">
        <Hero />
        <div className="relative z-10 isolate">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -z-10"
            style={{
              inset: `calc(24px - ${servicesBlendHeight}) 0 0`,
              backgroundImage: `linear-gradient(
                transparent,
                color-mix(in srgb, var(--kv-surface) 6%, transparent) calc(${servicesBlendHeight} * 0.18),
                color-mix(in srgb, var(--kv-surface) 44%, transparent) calc(${servicesBlendHeight} * 0.5),
                color-mix(in srgb, var(--kv-surface) 86%, transparent) calc(${servicesBlendHeight} * 0.82),
                var(--kv-surface) ${servicesBlendHeight}
              )`,
            }}
          />
          <Expertise showProjects={portfolio.length > 0} />
        </div>
      </div>
      <Tech />
      {portfolio.length > 0 && <Projects projects={portfolio.slice(0, homeProjectLimit)} hasMore={portfolio.length > homeProjectLimit} />}
      <Industries />
      <Process />
      <Manifesto />
      <Faq />
      <Contact />
    </main>
  );
}
