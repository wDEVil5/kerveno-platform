"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { ScrollReveal } from "@/components/site/scroll-reveal";

const GENERAL = [
  ["¿Qué tipo de proyectos desarrolla Kerveno?", "Sitios y plataformas web, software a medida y automatización de procesos."],
  ["¿Cómo se define el presupuesto de un proyecto?", "Primero conversamos y entendemos el alcance. Después enviamos una cotización por escrito, con partidas, supuestos y fecha de vigencia."],
  ["¿Trabajan con negocios que recién están comenzando?", "Sí. Cuéntanos qué necesitas y qué quieres lograr; te ayudamos a ordenar el resto."],
  ["¿Qué sucede después de entregar el software?", "Ponemos en marcha la solución y te acompañamos en los primeros pasos. La evolución y el mantenimiento se acuerdan por escrito."],
  ["¿Se puede mejorar un sistema que ya existe?", "En muchos casos sí. Primero revisamos lo que existe y definimos juntos qué conviene mejorar."],
] as const;

const DUDAS = [
  ["¿Cuánto cuesta una página web?", "Depende del contenido, funcionalidades y soporte. Entregamos una propuesta después del diagnóstico."],
  ["¿Podré actualizar el contenido?", "Definimos previamente qué partes serán administrables y cómo se realizarán los cambios."],
  ["¿Incluye dominio y hosting?", "El alcance y los costos externos se indican expresamente en cada cotización."],
] as const;

const VIEWS = [
  { id: "faq", label: "General", title: "Preguntas frecuentes" },
  { id: "dudas", label: "Desarrollo web", title: "Antes de crear tu sitio web" },
] as const;

type View = (typeof VIEWS)[number]["id"];

export function Faq() {
  const [view, setView] = useState<View>("faq");
  const [open, setOpen] = useState<number | null>(null);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);

  function changeView(next: View) {
    if (next === view) return;
    setView(next);
    setOpen(null);
  }

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number;

    switch (event.key) {
      case "ArrowLeft":
        nextIndex = (index + VIEWS.length - 1) % VIEWS.length;
        break;
      case "ArrowRight":
        nextIndex = (index + 1) % VIEWS.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = VIEWS.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    changeView(VIEWS[nextIndex].id);
    tabs.current[nextIndex]?.focus();
  }

  return (
    <section id="faq" aria-label="Preguntas frecuentes" className="scroll-mt-24 bg-surface">
      <ScrollReveal className="mx-auto max-w-329 px-6 py-20 sm:px-10 sm:py-24 lg:px-12 lg:py-28">
        <div role="tablist" aria-label="Temas de ayuda" className="mx-auto grid max-w-84.5 grid-cols-2 gap-2">
          {VIEWS.map(({ id, label }, index) => {
            const active = view === id;
            return (
              <button
                key={id}
                ref={(button) => { tabs.current[index] = button; }}
                id={`ayuda-tab-${id}`}
                type="button"
                role="tab"
                aria-controls={`ayuda-panel-${id}`}
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => changeView(id)}
                onKeyDown={(event) => handleTabKey(event, index)}
                className={`min-h-11 min-w-0 rounded-full border px-2 py-2 text-center text-[13px] leading-tight font-semibold transition-[background-color,border-color,color] duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris motion-reduce:transition-none ${active ? "border-graphite bg-graphite text-white" : "border-border bg-surface text-graphite hover:border-iris-soft hover:bg-iris-pale/30"}`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {VIEWS.map(({ id, title }) => (
          <div
            key={id}
            id={`ayuda-panel-${id}`}
            role="tabpanel"
            aria-labelledby={`ayuda-tab-${id}`}
            tabIndex={0}
            hidden={view !== id}
            className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-iris"
          >
            {view === id && (
              <div className="mt-10 grid gap-y-8 motion-safe:animate-[faq-view-enter_420ms_cubic-bezier(0.22,1,0.36,1)_both] sm:mt-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:grid-rows-[auto_1fr] lg:gap-x-[clamp(48px,8vw,112px)]">
                <div className="lg:pt-4">
                  <h2 className="max-w-115 text-balance font-display text-[34px] leading-[1.13] font-semibold tracking-[-0.035em] sm:text-[44px]">
                    {title}
                  </h2>
                </div>

                <ul role="list" className="min-w-0 divide-y divide-border border-y border-border lg:col-start-2 lg:row-span-2 lg:row-start-1">
                  {id === "faq" ? GENERAL.map(([question, answer], index) => {
                    const expanded = open === index;
                    return (
                      <li key={question}>
                        <h3>
                          <button
                            type="button"
                            aria-expanded={expanded}
                            aria-controls={`faq-answer-${index}`}
                            onClick={() => setOpen(expanded ? null : index)}
                            className="flex min-h-16 w-full items-center justify-between gap-4 px-1 py-4 text-left text-[15px] leading-6 font-semibold transition-colors duration-300 hover:text-iris focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-iris motion-reduce:transition-none sm:min-h-18 sm:gap-6 sm:px-4"
                          >
                            {question}
                            <span aria-hidden="true" className="relative grid size-4 shrink-0 place-items-center">
                              <span className="h-px w-3 rounded-full bg-current" />
                              <span className={`absolute h-3 w-px rounded-full bg-current transition-transform duration-300 ease-out motion-reduce:transition-none ${expanded ? "scale-y-0" : "scale-y-100"}`} />
                            </span>
                          </button>
                        </h3>
                        <div
                          id={`faq-answer-${index}`}
                          aria-hidden={!expanded}
                          className={`grid transition-[grid-template-rows,opacity] duration-440 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                        >
                          <div className="min-h-0 overflow-hidden">
                            <p className="max-w-[59ch] px-1 pb-5 text-[15px] leading-relaxed text-muted sm:px-4 sm:pb-6">{answer}</p>
                          </div>
                        </div>
                      </li>
                    );
                  }) : DUDAS.map(([question, answer]) => (
                    <li key={question} className="px-1 py-5 sm:px-4 sm:py-6">
                      <h3 className="text-[16px] leading-snug font-semibold">{question}</h3>
                      <p className="mt-2 max-w-[59ch] text-[15px] leading-relaxed text-muted">{answer}</p>
                    </li>
                  ))}
                </ul>

                <Link href="/#contacto" className="group inline-flex min-h-11 items-center justify-self-start rounded-sm text-[14px] leading-relaxed font-semibold text-iris transition-colors duration-300 hover:text-graphite focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-iris motion-reduce:transition-none lg:col-start-1 lg:row-start-2 lg:self-start">
                  ¿Tienes otra pregunta? Escríbenos <span aria-hidden="true" className="ml-1 kv-arrow kv-arrow-e">→</span>
                </Link>
              </div>
            )}
          </div>
        ))}
      </ScrollReveal>
    </section>
  );
}
