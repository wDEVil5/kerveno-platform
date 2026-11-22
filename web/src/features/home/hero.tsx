"use client";

import { useState } from "react";
import Link from "next/link";
import { Ico } from "./ico";

const SERVICES = [
  ["Desarrollo web", "Sitios y plataformas digitales, diseñados para explicar tu oferta y facilitar el contacto.", "/home/ico-web.svg"],
  ["Software a medida", "Herramientas internas para ordenar tareas y adaptar la tecnología a tu operación.", "/home/ico-codigo.svg"],
  ["Automatización de procesos", "Conectamos herramientas y reducimos trabajo manual en procesos repetitivos.", "/home/ico-rayo.svg"],
] as const;

export function Hero() {
  const [activeService, setActiveService] = useState<string | null>(null);
  const [hoveredService, setHoveredService] = useState<string | null>(null);
  const visibleService = hoveredService ?? activeService;
  return (
    <section className="hero-scroll-layer sticky top-[80px] z-0 isolate flex min-h-[calc(100svh-80px)] overflow-hidden bg-surface lg:top-[94px] lg:min-h-[calc(100svh-94px)]">
      {/* Luz lila y diagonales sutiles */}
      <div aria-hidden className="home-light-fade pointer-events-none absolute inset-x-0 -z-10 mx-auto hidden h-[716px] w-[1440px] max-w-none lg:block" style={{ left: "50%", top: "calc(50% - 316px)", transform: "translateX(-50%)" }}>
        {/* eslint-disable @next/next/no-img-element */}
        <img src="/home/hero-luz-1.svg" alt="" className="absolute" style={{ inset: "5.59% 28.47% 17.32% 29.31%", width: "42.22%", height: "77.09%" }} />
        <img src="/home/hero-luz-2.svg" alt="" className="absolute" style={{ inset: "23.6% 44.38% 22.77% 30.49%", width: "25.13%", height: "53.63%" }} />
        <img src="/home/hero-luz-3.svg" alt="" className="absolute" style={{ inset: "44.69% 28.68% 12.85% 28.68%", width: "42.64%", height: "42.46%" }} />
        <img src="/home/hero-luz-4.svg" alt="" className="absolute opacity-40" style={{ left: 385, top: -25, width: 673, height: 346 }} />
        <img src="/home/hero-isotipo.svg" alt="" width={77} height={81} className="absolute left-[50.4%] top-[44.1%] hidden -translate-x-1/2 -translate-y-1/2 lg:block" />
        {/* eslint-enable @next/next/no-img-element */}
      </div>
      <div className="relative mx-auto grid w-full max-w-[1440px] flex-1 items-center gap-10 px-6 py-16 lg:grid-cols-[480px_1fr_312px] lg:gap-0 lg:px-[84px] lg:py-20">
        <div className="relative z-10">
          <h1 className="font-display text-[40px] font-medium leading-[1.12] tracking-[-0.02em] sm:text-[48px] sm:leading-[54px]">
            Soluciones digitales que hacen crecer<span className="block text-muted">tu negocio.</span>
          </h1>
          <p className="mt-8 max-w-[420px] text-[17.5px] leading-[23px] tracking-[-0.02em] text-muted">
            Diseño, desarrollo y tecnología a medida para convertir ideas en productos reales.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/#contacto" className="inline-flex h-11 items-center gap-[10px] rounded-full bg-action pl-5 pr-[18px] font-display text-[15px] tracking-[-0.027em] text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris">
              Hablemos de tu proyecto
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/home/arrow-ne.svg" alt="" width={16} height={16} />
            </Link>
            <Link href="/#servicios" className="inline-flex h-11 items-center rounded-full border border-border bg-surface px-[19px] font-display text-[15px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris">
              Explorar servicios
            </Link>
          </div>
        </div>
        <div aria-hidden className="relative h-12 lg:hidden">
          {/* eslint-disable @next/next/no-img-element */}
          <div aria-hidden className="home-light-fade pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[716px] w-[1440px] max-w-none -translate-x-1/2 -translate-y-1/2 scale-[0.85] lg:hidden">
        <img src="/home/hero-luz-1.svg" alt="" className="absolute" style={{ inset: "5.59% 28.47% 17.32% 29.31%", width: "42.22%", height: "77.09%" }} />
        <img src="/home/hero-luz-2.svg" alt="" className="absolute" style={{ inset: "23.6% 44.38% 22.77% 30.49%", width: "25.13%", height: "53.63%" }} />
        <img src="/home/hero-luz-3.svg" alt="" className="absolute" style={{ inset: "44.69% 28.68% 12.85% 28.68%", width: "42.64%", height: "42.46%" }} />
        <img src="/home/hero-luz-4.svg" alt="" className="absolute opacity-40" style={{ left: 385, top: -25, width: 673, height: 346 }} />
        <img src="/home/hero-isotipo.svg" alt="" width={77} height={81} className="absolute left-[50.4%] top-[44.1%] -translate-x-1/2 -translate-y-1/2 opacity-60 blur-[2px]" />
          </div>
          {/* eslint-enable @next/next/no-img-element */}
        </div>
        <div aria-hidden className="hidden lg:block" />
        <ul className="relative z-10 lg:ml-0">
          {SERVICES.map(([label, description, icon], i) => (
            <li
              key={label}
              onPointerEnter={(event) => { if (event.pointerType === "mouse") setHoveredService(label); }}
              onPointerLeave={() => setHoveredService(null)}
              className={i < SERVICES.length - 1 ? "border-b border-border" : ""}
            >
              <button
                type="button"
                aria-expanded={visibleService === label}
                aria-controls={`hero-service-${i}`}
                onClick={() => {
                  setHoveredService(null);
                  setActiveService((current) => current === label ? null : label);
                }}
                className="flex min-h-[65px] w-full items-center gap-8 py-3 pl-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-iris focus-visible:ring-offset-2"
              >
                <span><Ico src={icon} size={26} /></span>
                <span className="text-[18px] tracking-[-0.022em]">{label}</span>
              </button>
              <div id={`hero-service-${i}`} aria-hidden={visibleService !== label} className={`grid transition-[grid-template-rows,opacity,transform] duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${visibleService === label ? "grid-rows-[1fr] translate-y-0 opacity-100" : "grid-rows-[0fr] -translate-y-1 opacity-0"}`}>
                <div className="min-h-0 overflow-hidden">
                  <p className="pb-5 pl-[58px] pr-3 text-[14px] leading-6 text-muted">{description}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
