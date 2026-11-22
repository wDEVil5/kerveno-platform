"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ScrollReveal } from "@/components/site/scroll-reveal";
import { Ico } from "./ico";

/* eslint-disable @next/next/no-img-element */
const TECHNOLOGIES = [
  ["Figma", "figma", 268, 178, "Diseñamos y probamos recorridos antes de construirlos.", true],
  ["TypeScript", "typescript", 465, 85, "Detectamos errores de tipos antes de que lleguen a producción."],
  ["SQL", "", 921, 116, "Consultamos y relacionamos datos para búsquedas y reportes."],
  ["Next.js", "nextdotjs", 1178, 166, "Organizamos las rutas y el renderizado de sitios y aplicaciones web.", true],
  ["PostgreSQL", "postgresql", 1305, 294, "Guardamos datos relacionados con reglas que mantienen su consistencia."],
  ["Supabase", "supabase", 1140, 476, "Integramos cuentas, base de datos y almacenamiento de archivos.", true],
  ["Tailwind CSS", "tailwindcss", 1270, 584, "Aplicamos estilos coherentes en pantallas de distintos tamaños.", true],
  ["Node.js", "nodedotjs", 351, 616, "Ejecutamos JavaScript en el servidor y conectamos servicios.", true],
  ["Git", "git", 227, 428, "Registramos cambios de código para revisarlos y colaborar."],
  ["Python", "python", 117, 557, "Procesamos archivos y automatizamos tareas repetitivas."],
  ["React", "react", 143, 286, "Construimos interfaces interactivas con componentes reutilizables."],
  ["HTML5", "html5", 685, 142, "Damos estructura al contenido para que sea fácil de leer y navegar."],
  ["CSS", "css", 87, 417, "Adaptamos la composición, el contraste y el movimiento a cada pantalla."],
  ["JavaScript", "javascript", 118, 101, "Conectamos las acciones de la interfaz con la lógica de la aplicación."],
  ["Docker", "docker", 1345, 431, "Reproducimos el entorno de desarrollo local para trabajar con la misma configuración."],
  ["GitHub Actions", "githubactions", 1098, 642, "Automatizamos las comprobaciones de código y la aplicación de migraciones."],
] as const;

// Marcas decorativas en el plano de fondo. Las posiciones se expresan como porcentajes.
const DISTANT_LOGOS = [
  ["git", 4, 26, 24],
  ["docker", 14, 9, 19],
  ["supabase", 29, 22, 17],
  ["react", 39, 16, 30],
  ["python", 58, 7, 18],
  ["typescript", 68, 8, 26],
  ["css", 76, 15, 16],
  ["figma", 92, 13, 29],
  ["tailwindcss", 96, 31, 23],
  ["nextdotjs", 18, 43, 26],
  ["postgresql", 82, 40, 21],
  ["html5", 2, 77, 25],
  ["javascript", 20, 67, 18],
  ["react", 97, 67, 24],
  ["githubactions", 80, 72, 18],
  ["typescript", 14, 88, 20],
  ["postgresql", 36, 87, 29],
  ["figma", 50, 92, 18],
  ["nodedotjs", 65, 85, 22],
  ["docker", 94, 89, 30],
] as const;

const TRAITS = [
  ["Moderno", "Stack actual y mantenible", "/home/ico-moderno.svg"],
  ["Flexible", "Se adapta a cada proyecto", "/home/ico-flexible.svg"],
  ["Escalable", "Listo para crecer contigo", "/home/ico-escalable.svg"],
] as const;

type Technology = (typeof TECHNOLOGIES)[number][0];

export function Tech() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<Technology | null>(null);
  const [hovered, setHovered] = useState<Technology | null>(null);
  const [focused, setFocused] = useState<Technology | null>(null);
  const active = hovered ?? focused ?? selected;
  const technology = TECHNOLOGIES.find(([name]) => name === active);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window)) return;

    const desktopMotion = window.matchMedia("(min-width: 64rem) and (prefers-reduced-motion: no-preference)");
    let visible = false;
    let frame = 0;
    const syncDepth = () => {
      frame = 0;
      const { top, height } = section.getBoundingClientRect();
      const centerOffset = (window.innerHeight - height) / 2 - top;
      const progress = Math.max(-1, Math.min(1, centerOffset / (height * 0.65)));
      section.style.setProperty("--tech-scroll-progress", progress.toFixed(3));
    };
    const scheduleDepth = () => {
      if (visible && desktopMotion.matches && !frame) {
        frame = window.requestAnimationFrame(syncDepth);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      section.toggleAttribute("data-in-view", visible);
      scheduleDepth();
    });

    observer.observe(section);
    window.addEventListener("scroll", scheduleDepth, { passive: true });
    window.addEventListener("resize", scheduleDepth);
    desktopMotion.addEventListener("change", scheduleDepth);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scheduleDepth);
      window.removeEventListener("resize", scheduleDepth);
      desktopMotion.removeEventListener("change", scheduleDepth);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={sectionRef} id="stack" aria-labelledby="stack-title" className="tech-section relative isolate scroll-mt-24 overflow-hidden bg-surface">
      <ScrollReveal className="relative mx-auto max-w-[760px] px-6 pt-16 lg:aspect-[1440/746.4] lg:max-w-[1440px] lg:p-0">
        <div aria-hidden="true" className="tech-distant-layer pointer-events-none absolute inset-0 hidden lg:block">
          {DISTANT_LOGOS.map(([slug, left, top, size]) => (
            <img
              key={`${slug}-${left}`}
              src={`https://cdn.simpleicons.org/${slug}/111318`}
              alt=""
              width={size}
              height={size}
              className="tech-distant-logo absolute"
              style={{ left: `${left}%`, top: `${top}%` }}
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>

        <div className="relative text-center lg:absolute lg:inset-x-[21%] lg:top-[29.5%]">
          <h2 id="stack-title" className="font-display text-[36px] font-semibold leading-[1.14] tracking-[-0.03em] sm:text-[44px] lg:text-[clamp(36px,3.61vw,52px)]">
            La tecnología correcta.
            <span className="block text-muted">Para cada gran idea.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-[680px] text-[16px] leading-[1.45] text-muted lg:mt-[clamp(14px,1.6vw,24px)] lg:text-[clamp(14px,1.18vw,17px)]">
            Elegimos herramientas por lo que pueden resolver, no por su popularidad. Diseño, desarrollo y sistemas pensados para funcionar juntos.
          </p>
        </div>

        <ul aria-label="Explorar tecnologías" className="tech-field relative mt-8 flex flex-wrap justify-center gap-y-1 lg:pointer-events-none lg:absolute lg:inset-0 lg:mt-0 lg:block">
          {TECHNOLOGIES.map(([name, slug, x, y, , near], index) => (
            <li
              key={name}
              className="tech-node w-1/3 lg:w-auto"
              data-plane={near ? "near" : "middle"}
              style={{
                "--tech-node-x": `${(x / 1440) * 100}%`,
                "--tech-node-y": `${(y / 746.4) * 100}%`,
                "--tech-float-delay": `${-(index * 0.81)}s`,
                "--tech-float-duration": `${7 + (index % 4) * 0.7}s`,
                "--tech-node-drift": `${(index % 2 === 0 ? 1 : -1) * (3 + (index % 3))}px`,
                "--tech-node-lift": `${-(7 + (index % 4))}px`,
                "--tech-parallax-x": `${(x - 720) / 29}px`,
                "--tech-parallax-y": `${(y - 373.2) / 14}px`,
              } as CSSProperties}
            >
              <button
                type="button"
                aria-pressed={selected === name}
                aria-controls="stack-detail"
                data-active={active === name}
                className="tech-button flex min-h-[76px] w-full items-center justify-center rounded-xl px-1 py-1.5 text-center text-[11px] font-medium leading-4 sm:text-xs lg:w-[92px]"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setHovered(name);
                }}
                onPointerLeave={() => setHovered(null)}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible")) setFocused(name);
                }}
                onBlur={() => setFocused(null)}
                onClick={() => setSelected((previous) => previous === name ? null : name)}
              >
                <span className="tech-button-content flex flex-col items-center gap-2">
                  <span aria-hidden="true" className="tech-tile">
                    {slug ? (
                      <img src={`https://cdn.simpleicons.org/${slug}/111318`} alt="" width={23} height={23} loading="lazy" decoding="async" />
                    ) : (
                      <span className="font-display text-[11px] font-bold">SQL</span>
                    )}
                  </span>
                  <span>{name}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <ul className="absolute inset-x-[30%] top-[62%] hidden grid-cols-3 text-center lg:grid">
          {TRAITS.map(([title, description, icon]) => (
            <li key={title} className="flex flex-col items-center gap-1.5 px-1">
              <Ico src={icon} size={19} />
              <span className="font-display text-[13px] font-semibold leading-4">{title}</span>
              <span className="text-[11px] leading-[1.35] text-muted">{description}</span>
            </li>
          ))}
        </ul>

        <div id="stack-detail" role="status" aria-atomic="true" className="relative mx-auto mt-5 grid min-h-[76px] max-w-[420px] place-items-center text-center lg:absolute lg:inset-x-[28%] lg:top-[73.5%] lg:mt-0 lg:min-h-[64px] lg:max-w-none">
          {technology && (
            <p key={technology[0]} className="tech-detail">
              <strong className="block font-display text-sm font-semibold text-iris">{technology[0]}</strong>
              <span className="mt-1 block text-[13px] leading-[1.45] text-muted">{technology[4]}</span>
            </p>
          )}
        </div>
      </ScrollReveal>

      <p className="mx-auto px-6 pb-12 pt-5 text-center text-[11.5px] leading-4 text-muted lg:pb-16 lg:pt-0">
        Tecnologías de referencia, no alianzas ni certificaciones oficiales
      </p>
    </section>
  );
}
