"use client";

import { useEffect, useRef } from "react";
import { ScrollReveal } from "@/components/site/scroll-reveal";
import { Ico } from "./ico";

const STEPS = [
  ["Descubrimos", "Conocemos tu operación y definimos qué problema conviene resolver primero.", "/home/proc-descubrimos.svg"],
  ["Diseñamos", "Acordamos el alcance y diseñamos cómo funcionará la solución.", "/home/proc-disenamos.svg"],
  ["Construimos", "Desarrollamos por etapas y revisamos los avances contigo.", "/home/proc-construimos.svg"],
  ["Evolucionamos", "Te acompañamos en la puesta en marcha y acordamos las mejoras que siguen.", "/home/proc-evolucionamos.svg"],
] as const;

export function Process() {
  const flowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const flow = flowRef.current;
    if (!flow || !("IntersectionObserver" in window) || typeof flow.animate !== "function") return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const desktop = window.matchMedia("(min-width: 64rem)");
    const steps = [...flow.querySelectorAll("[data-process-step]")];
    const animations = new Set<Animation>();
    const visibleRatio = 0.78;

    function play(element: Element | null, frames: Keyframe[], options: KeyframeAnimationOptions) {
      if (!element) return;
      const animation = element.animate(frames, options);
      animations.add(animation);
      animation.addEventListener("finish", () => animations.delete(animation), { once: true });
    }

    function cancelAnimations() {
      for (const animation of animations) animation.cancel();
      animations.clear();
    }

    const observer = new IntersectionObserver((entries) => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio < visibleRatio) continue;
        observer.unobserve(target);
        if (!motion.matches) continue;

        if (target === flow) {
          if (desktop.matches) {
            play(flow.querySelector("[data-process-track]"), [
              { transform: "scaleX(0)", opacity: 0.65 },
              { transform: "scaleX(1)", opacity: 0.65, offset: 0.82 },
              { transform: "scaleX(1)", opacity: 0 },
            ], { duration: 1260, easing: "ease-in-out" });
          }
          continue;
        }

        const delay = desktop.matches ? 80 + steps.indexOf(target) * 235 : 0;
        play(target.querySelector("[data-process-content]"), [
          { transform: "translateY(5px)", opacity: 0.88 },
          { transform: "translateY(0)", opacity: 1 },
        ], { duration: 700, delay, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" });
        play(target.querySelector("[data-process-ring]"), [
          { opacity: 0 }, { opacity: 0.55, offset: 0.38 }, { opacity: 0 },
        ], { duration: 760, delay, easing: "ease-out" });
      }
    }, { threshold: visibleRatio, rootMargin: "0px 0px -88px 0px" });

    observer.observe(flow);
    steps.forEach((step) => observer.observe(step));
    motion.addEventListener("change", cancelAnimations);

    return () => {
      observer.disconnect();
      motion.removeEventListener("change", cancelAnimations);
      cancelAnimations();
    };
  }, []);

  return (
    <section id="proceso" aria-labelledby="proceso-title" className="relative isolate scroll-mt-24 overflow-hidden bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "radial-gradient(ellipse 70% 42% at 50% 56%, rgb(93 75 224 / 5%), transparent)" }}
      />

      <div className="mx-auto max-w-[1380px] px-6 py-20 sm:px-10 sm:py-24 lg:px-12 lg:py-[112px]">
        <ScrollReveal delay={140} className="mx-auto max-w-[880px] text-center">
          <h2 id="proceso-title" className="text-balance font-display text-[34px] leading-[1.12] font-semibold tracking-[-0.035em] sm:text-[48px]">
            Un proceso simple y colaborativo<span aria-hidden="true" className="text-iris">.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-[590px] text-pretty text-[17px] leading-relaxed text-muted sm:text-[19px]">
            Del diagnóstico a la puesta en marcha, revisamos contigo las decisiones y los avances.
          </p>
        </ScrollReveal>

        <div ref={flowRef} className="relative mx-auto mt-12 max-w-[520px] sm:mt-16 lg:mt-[72px] lg:max-w-[1220px]">
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-[12.5%] top-8 hidden h-px bg-iris-soft/55 lg:block">
            <span data-process-track className="absolute inset-0 origin-left bg-iris opacity-0" />
          </span>

          <ol className="relative grid gap-y-[30px] lg:grid-cols-4 lg:gap-y-0">
            {STEPS.map(([title, description, icon], index) => (
              <li
                key={title}
                data-process-step
                className="relative grid min-w-0 grid-cols-[54px_minmax(0,1fr)] items-start gap-5 lg:flex lg:flex-col lg:items-center lg:gap-0 lg:px-[clamp(12px,2vw,29px)] lg:text-center"
              >
                {index < STEPS.length - 1 && (
                  <span aria-hidden="true" className="pointer-events-none absolute top-[27px] bottom-[-57px] left-[26.5px] w-px bg-iris-soft/50 lg:hidden" />
                )}
                <span className="relative z-10 flex size-[54px] items-center justify-center rounded-full border border-iris-soft/45 bg-white bg-linear-to-br from-white to-iris-pale shadow-[0_5px_15px_rgba(93,75,224,0.07)] lg:size-16">
                  <span aria-hidden="true" data-process-ring className="pointer-events-none absolute -inset-1.5 rounded-full border border-iris-soft opacity-0" />
                  <Ico src={icon} size={31} />
                </span>
                <div data-process-content className="pt-1 lg:pt-7">
                  <h3 className="font-display text-[23px] leading-tight font-semibold tracking-[-0.025em] xl:text-[26px]">{title}</h3>
                  <p className="mt-2 max-w-[240px] text-pretty text-[15px] leading-[1.6] text-muted sm:text-[16px]">{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
