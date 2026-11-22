"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ScrollReveal } from "@/components/site/scroll-reveal";
import { Ico } from "./ico";

/* eslint-disable @next/next/no-img-element */
const SALES_TOTAL = 12_480_000;
const salesFormat = new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP" });
const salesLabel = salesFormat.format(SALES_TOTAL);
const DAYS = [["Lun", "24"], ["Mar", "25"], ["Mié", "26"], ["Jue", "27"]] as const;
const TASKS = [
  ["Pedidos", "Listo", true],
  ["Inventario", "Listo", true],
  ["Reportes", "En curso", false],
] as const;

function Card({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <li className="flex min-w-0 flex-col rounded-[24px] border border-border bg-surface p-[18px] sm:p-6 xl:p-7">
      <h3 className="font-display text-[28px] leading-tight font-semibold tracking-[-0.025em] xl:text-[33px]">{title}</h3>
      <p className="mt-2.5 mb-6 max-w-[310px] text-[16px] leading-relaxed text-muted xl:text-[17px]">{text}</p>
      <div data-industry-preview className="mt-auto flex min-h-[152px] min-w-0 flex-col overflow-hidden rounded-[15px] border border-border bg-surface sm:min-h-[166px] xl:min-h-[175px]">
        {children}
      </div>
    </li>
  );
}

export function Industries() {
  const cards = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = cards.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!list || reducedMotion.matches || !("IntersectionObserver" in window) || typeof list.animate !== "function") return;

    const running = new Set<Animation>();
    const easing = "cubic-bezier(0.22, 1, 0.36, 1)";
    const threshold = 0.4;
    const amount = list.querySelector("[data-industry-amount]");
    let countFrame = 0;

    function play(element: Element, frames: Keyframe[], duration: number, delay: number) {
      const animation = element.animate(frames, { duration, delay, easing, fill: "backwards" });
      running.add(animation);
      animation.addEventListener("finish", () => running.delete(animation), { once: true });
    }

    function countSales(element: Element, duration: number, delay: number) {
      const start = performance.now() + delay;
      element.textContent = salesFormat.format(0);

      function update(now: number) {
        const progress = Math.min(1, Math.max(0, (now - start) / duration));
        const eased = 1 - (1 - progress) ** 3;
        element.textContent = salesFormat.format(Math.round(SALES_TOTAL * eased));
        countFrame = progress < 1 ? window.requestAnimationFrame(update) : 0;
      }

      countFrame = window.requestAnimationFrame(update);
    }

    const observer = new IntersectionObserver((entries) => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio < threshold) continue;
        observer.unobserve(target);
        if (reducedMotion.matches) continue;

        const chart = target.querySelector("[data-industry-chart]");
        if (chart) {
          const duration = 1040;
          const delay = 120;
          play(chart, [
            { clipPath: "inset(0 100% 0 0)", opacity: 0.6 },
            { clipPath: "inset(0 0 0 0)", opacity: 1 },
          ], duration, delay);
          if (amount) countSales(amount, duration, delay);
        }

        target.querySelectorAll("[data-industry-item]").forEach((item, index) => {
          play(item, [
            { transform: "translateY(5px)", opacity: 0.45 },
            { transform: "translateY(0)", opacity: 1 },
          ], 470, index * 75);
        });

        target.querySelectorAll("[data-industry-check]").forEach((check, index) => {
          play(check, [
            { transform: "scale(0.85)", opacity: 0 },
            { transform: "scale(1)", opacity: 1 },
          ], 280, 480 + index * 325);
        });
      }
    }, { threshold, rootMargin: "0px 0px -24px" });

    function stop() {
      observer.disconnect();
      window.cancelAnimationFrame(countFrame);
      if (amount) amount.textContent = salesLabel;
      for (const animation of running) animation.cancel();
      running.clear();
    }

    function handleMotionChange() {
      if (reducedMotion.matches) stop();
    }

    list.querySelectorAll("[data-industry-preview]").forEach((preview) => observer.observe(preview));
    reducedMotion.addEventListener("change", handleMotionChange);

    return () => {
      stop();
      reducedMotion.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <section id="industrias" aria-labelledby="industrias-title" className="relative isolate scroll-mt-24 overflow-hidden bg-surface">
      <img src="/home/ind-luz.svg" alt="" aria-hidden="true" width={1440} height={846} className="home-light-fade pointer-events-none absolute inset-0 -z-10 hidden h-full w-full object-cover lg:block" />

      <div className="mx-auto max-w-[1316px] px-6 py-20 sm:px-10 sm:py-24 lg:px-12 lg:py-[104px]">
        <ScrollReveal className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)] lg:items-center lg:gap-[clamp(36px,5vw,72px)]">
          <h2 id="industrias-title" className="font-display text-[34px] leading-[1.12] font-semibold tracking-[-0.035em] sm:text-[45px] lg:text-[clamp(40px,3.8vw,54px)]">
            Software para personas.<br />Impacto en operaciones.
          </h2>
          <p className="max-w-[390px] text-pretty text-[17px] leading-relaxed text-muted sm:text-[18px] lg:border-l lg:border-border lg:pl-7">
            Soluciones digitales que simplifican procesos, conectan equipos y generan resultados reales.
          </p>
        </ScrollReveal>

        <ul ref={cards} role="list" className="mx-auto mt-10 grid max-w-[460px] gap-5 sm:mt-12 lg:max-w-none lg:grid-cols-3 xl:gap-6">
          <Card title="Comercio" text="Experiencias de compra claras, ágiles y efectivas.">
            <div role="img" aria-label={`Ventas de ejemplo: ${salesLabel}, tendencia positiva del 18 por ciento`} className="flex flex-1 flex-col justify-between gap-2 px-3.5 py-3 sm:px-4 sm:py-3.5 xl:px-5">
              <div data-industry-item>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[14px] font-medium text-muted sm:text-[15px]">Ventas</p>
                  <span className="shrink-0 rounded-[9px] bg-iris-pale px-2.5 py-1 text-[12px] leading-4 font-semibold text-accent">↑ +18%</span>
                </div>
                <p data-industry-amount className="font-display text-[24px] leading-[1.25] font-bold tracking-[-0.02em] tabular-nums xl:text-[26px]">{salesLabel}</p>
              </div>
              <img data-industry-chart src="/home/ind-grafico.svg" alt="" width={302} height={76} className="mx-auto h-auto w-full max-w-[302px]" />
            </div>
          </Card>

          <Card title="Servicios" text="Solicitudes, reservas y flujos que convierten el interés en acción.">
            <div className="flex min-h-[52px] items-center justify-between gap-2 border-b border-border px-3.5 sm:px-4 xl:px-5">
              <span className="flex min-w-0 items-center gap-2.5">
                <Ico src="/home/ind-calendario.svg" size={23} />
                <span className="font-display text-[14px] leading-tight font-semibold sm:text-[15px]">Reservar servicio</span>
              </span>
              <Ico src="/home/ind-siguiente.svg" size={17} />
            </div>
            <div className="grid flex-1 grid-cols-4 gap-1.5 p-2.5 sm:gap-2">
              {DAYS.map(([day, date]) => (
                <div key={date} data-industry-item className={`flex min-h-[64px] min-w-0 flex-col items-center justify-center gap-1 rounded-[10px] ${date === "25" ? "bg-iris-pale text-accent" : "border border-border text-muted"}`}>
                  <span className="text-[11px] leading-4 sm:text-[12px]">{day}</span>
                  <span className="font-display text-[19px] leading-6 font-bold">{date}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Operaciones" text="Procesos más ordenados, integrados y medibles.">
            <ul role="list" className="grid flex-1 grid-rows-3 divide-y divide-border">
              {TASKS.map(([name, status, done]) => (
                <li key={name} data-industry-item className="flex min-h-12 items-center gap-2 px-3.5 sm:gap-2.5 sm:px-4 xl:gap-3 xl:px-5">
                  <span aria-hidden="true" className="relative size-[18px] shrink-0 rounded-[4px] border border-muted bg-surface">
                    {done && (
                      <span data-industry-check className="absolute -inset-px grid place-items-center rounded-[4px] bg-accent">
                        <img src="/home/ind-check.svg" alt="" width={16} height={16} />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1 font-display text-[14px] font-semibold sm:text-[15px]">{name}</span>
                  <span className={`shrink-0 rounded-[8px] px-2 py-1 text-[12px] leading-4 font-medium xl:px-2.5 ${done ? "bg-[#e9f8eb] text-[#2e7545]" : "bg-soft text-muted"}`}>{status}</span>
                </li>
              ))}
            </ul>
          </Card>
        </ul>
      </div>
    </section>
  );
}
