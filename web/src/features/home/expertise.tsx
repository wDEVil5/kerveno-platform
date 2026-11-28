"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import { Ico } from "./ico";
import { ScrollReveal } from "@/components/site/scroll-reveal";

/* eslint-disable @next/next/no-img-element */
const SERVICES = [
  {
    key: "web",
    visual: "/home/exp-visual.webp",
    icon: "/home/tab-capas.svg",
    title: "Desarrollo web",
    text: "Sitios y plataformas web modernas, rápidas y escalables, diseñadas para convertir y crecer.",
    points: ["Diseño a medida y centrado en el usuario", "Alto rendimiento y optimización", "Escalabilidad y mantenimiento continuo"],
    cta: ["Explorar desarrollo web", "/servicios/desarrollo-web"],
  },
  {
    key: "software",
    visual: "/home/exp-software.webp",
    icon: "/home/tab-codigo.svg",
    title: "Software a medida",
    text: "Sistemas internos y aplicaciones pensadas para operar mejor cuando una planilla ya no alcanza.",
    points: ["Levantamiento de lo que realmente necesitas", "Desarrollo por etapas, con avances visibles", "Evolución y mantenimiento posterior"],
    cta: ["Explorar software a medida", "/servicios/software"],
  },
  {
    key: "auto",
    visual: "/home/exp-automation.webp",
    icon: "/home/tab-rayo.svg",
    title: "Automatización",
    text: "Menos tareas repetitivas: conectamos tus herramientas y ordenamos los procesos que hoy haces a mano.",
    points: ["Integración entre las herramientas que ya usas", "Procesos ordenados y trazables", "Ajustes a medida que tu operación cambia"],
    cta: ["Explorar automatización", "/servicios/automatizacion"],
  },
] as const;

const VALUES = [
  ["A medida", "Diseño centrado en tu negocio"],
  ["Rápido", "Rendimiento y optimización"],
  ["Escalable", "Preparado para crecer contigo"],
  ["Continuo", "Evolución y mantenimiento"],
];

export function Expertise({ showProjects }: { showProjects: boolean }) {
  const [activeIndex, setActiveIndex] = useState(0);

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = (index + 1) % SERVICES.length;
        break;
      case "ArrowLeft":
        next = (index + SERVICES.length - 1) % SERVICES.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = SERVICES.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    setActiveIndex(next);
    document.getElementById(`servicio-tab-${SERVICES[next].key}`)?.focus();
  }

  return (
    <section id="servicios" aria-labelledby="servicios-title" className="relative isolate scroll-mt-24 overflow-hidden">
      <img src="/home/exp-atmosfera.svg" alt="" aria-hidden className="home-light-fade pointer-events-none absolute left-1/2 top-0 -z-10 hidden h-240 w-360 max-w-none -translate-x-1/2 lg:block" />

      <ScrollReveal className="mx-auto max-w-360 px-5 pb-16 pt-19 sm:px-8 sm:pb-24 sm:pt-24 lg:px-[clamp(32px,5vw,80px)] lg:pt-27">
        <div className="mx-auto max-w-190 text-center">
          <h2 id="servicios-title" className="font-display text-[34px] font-semibold leading-[1.1] tracking-[-0.035em] text-balance sm:text-[48px]">
            Qué podemos construir contigo
          </h2>
        </div>

        <div role="tablist" aria-label="Tipos de servicio" className="relative mx-auto mt-9 grid max-w-180 grid-cols-3 border-b border-border sm:mt-12">
          {SERVICES.map((service, index) => (
            <button
              key={service.key}
              id={`servicio-tab-${service.key}`}
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              aria-controls={`servicio-panel-${service.key}`}
              tabIndex={index === activeIndex ? 0 : -1}
              onClick={() => setActiveIndex(index)}
              onKeyDown={(event) => handleTabKey(event, index)}
              className="flex min-h-18.5 min-w-0 cursor-pointer flex-col items-center justify-center gap-2 rounded-t-xl px-1.5 py-3 font-display text-xs leading-tight font-semibold text-muted transition-colors duration-250 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-iris aria-selected:text-foreground motion-reduce:transition-none sm:min-h-16 sm:flex-row sm:gap-3 sm:px-4 sm:text-[16px]"
            >
              <Ico src={service.icon} size={22} />
              <span className="text-balance sm:whitespace-nowrap">{service.title}</span>
            </button>
          ))}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-px left-0 flex w-1/3 justify-center transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          >
            <span className="h-0.5 w-[calc(100%-24px)] max-w-40 rounded-full bg-iris" />
          </span>
        </div>

        <div className="mt-10 sm:mt-14 lg:mt-16">
          {SERVICES.map((service, index) => (
            <div
              key={service.key}
              id={`servicio-panel-${service.key}`}
              role="tabpanel"
              aria-labelledby={`servicio-tab-${service.key}`}
              hidden={index !== activeIndex}
              tabIndex={0}
              className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-iris"
            >
              {index === activeIndex && <ServiceContent service={service} showProjects={showProjects} />}
            </div>
          ))}
        </div>

        <dl className="mx-auto mt-12 grid max-w-280 grid-cols-2 gap-x-5 gap-y-8 text-center sm:mt-16 sm:gap-x-8 lg:mt-19 lg:grid-cols-4">
          {VALUES.map(([title, description], index) => (
            <div key={title} className={`flex flex-col items-center gap-2 ${index > 0 ? "lg:border-l lg:border-border" : ""}`}>
              <dt className="font-display text-[21px] font-semibold leading-7 tracking-[-0.03em] lg:text-[24px]">{title}</dt>
              <dd className="max-w-57.5 text-[13px] leading-5 text-muted">{description}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-8 text-center text-[14px] text-muted sm:mt-10">
          ¿No sabes cuál elegir?{" "}
          <Link href="/servicios" className="group inline-flex min-h-11 items-center gap-1.5 rounded-sm font-semibold text-iris underline-offset-4 hover:text-graphite hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris">
            Revisa la guía de servicios <span aria-hidden="true" className="kv-arrow kv-arrow-ne">↗</span>
          </Link>
        </p>
      </ScrollReveal>
    </section>
  );
}

function ServiceContent({ service, showProjects }: { service: (typeof SERVICES)[number]; showProjects: boolean }) {
  return (
    <div className="grid items-center gap-8 motion-safe:animate-[service-enter_420ms_cubic-bezier(0.22,1,0.36,1)] sm:gap-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-[clamp(32px,5vw,76px)]">
      <div className="mx-auto w-full max-w-130 min-w-0 lg:col-start-2 lg:row-start-1">
        <div className="flex items-center gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] border border-border bg-soft sm:size-13.5">
            <Ico src={service.icon} size={27} />
          </span>
          <h3 className="font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.03em] sm:text-[36px] lg:text-[clamp(30px,2.8vw,40px)]">{service.title}</h3>
        </div>
        <p className="mt-5 max-w-110 text-[17px] leading-[1.55] text-muted sm:mt-6 sm:text-[18px]">{service.text}</p>
        <ul className="mt-6 grid gap-3.5">
          {service.points.map((point) => (
            <li key={point} className="flex items-start gap-3.5 text-[15px] leading-6 text-muted sm:text-[16px]">
              <Ico src="/home/check.svg" size={20} className="mt-0.5" />
              {point}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3.5">
          <Link href={service.cta[1]} className="group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-action px-5 font-display text-[14px] text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris">
            {service.cta[0]} <img src="/home/arrow-ne.svg" alt="" width={16} height={16} className="shrink-0 brightness-0 invert kv-arrow kv-arrow-ne" />
          </Link>
          {showProjects && (
            <Link href="/#proyectos" className="inline-flex min-h-12 items-center rounded-full border border-border bg-surface px-5 font-display text-[14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris">
              Ver proyectos
            </Link>
          )}
        </div>
      </div>

      <div aria-hidden="true" className="service-visual-frame relative mx-auto aspect-[731.25/478.125] w-full max-w-182.75 min-w-0 lg:col-start-1 lg:row-start-1">
        <Image src={service.visual} alt="" fill sizes="(min-width: 1024px) 731px, 100vw" className="object-contain" />
      </div>
    </div>
  );
}
