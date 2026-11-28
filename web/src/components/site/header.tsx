"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Brand } from "./brand";

const LINKS = [
  ["servicios", "Servicios", "/servicios"],
  ["proyectos", "Proyectos", "/proyectos"],
  ["proceso", "Proceso", "/#proceso"],
  ["nosotros", "Nosotros", "/nosotros"],
] as const;
const LINKS_WITHOUT_PROJECTS = LINKS.filter(([id]) => id !== "proyectos");

const linkFocus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris";

function Arrow() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/home/flecha-diagonal.svg" alt="" width={13} height={13} className="shrink-0 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />;
}

export function SiteHeader({ showProjects }: { showProjects: boolean }) {
  const links = showProjects ? LINKS : LINKS_WITHOUT_PROJECTS;
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<string | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isHome) return;
    const sections = links.flatMap(([id]) => {
      const element = document.getElementById(id);
      return element ? [element] : [];
    });
    let frame = 0;

    function update() {
      frame = 0;
      const readingLine = Math.min(208, window.innerHeight * 0.28);
      const visible = sections.find((element) => {
        const { top, bottom } = element.getBoundingClientRect();
        return top <= readingLine && bottom > readingLine;
      });
      setSection(visible?.id ?? null);
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = new ResizeObserver(schedule);
    sections.forEach((element) => observer.observe(element));

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [isHome, links]);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 64rem)");

    function close() {
      setOpen(false);
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      close();
      menuButton.current?.focus();
    }

    function handleOutside(event: PointerEvent) {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) close();
    }

    document.addEventListener("keydown", handleKey);
    document.addEventListener("pointerdown", handleOutside);
    window.addEventListener("popstate", close);
    desktop.addEventListener("change", close);

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("pointerdown", handleOutside);
      window.removeEventListener("popstate", close);
      desktop.removeEventListener("change", close);
    };
  }, [open]);

  const active = isHome ? section : pathname.split("/")[1];
  const activeIndex = links.findIndex(([id]) => id === active);
  const indicator = hovered ?? focused ?? activeIndex;
  const navigation = links.map(([id, label, page]) => ({
    id,
    label,
    href: isHome ? `/#${id}` : page,
    current: isHome ? (active === id ? "location" : undefined) : (pathname === page ? "page" : undefined),
  } as const));

  return (
    <header ref={headerRef} className="sticky top-3 z-50 px-4 lg:px-6">
      <div className="mx-auto max-w-322 rounded-[20px] border border-border bg-surface">
        <div className="flex h-17 items-center justify-between gap-3 px-4.5 lg:h-20.5">
          <Brand onNavigate={() => setOpen(false)} />
          <nav aria-label="Principal" className={`hidden h-12.5 items-center rounded-2xl bg-soft px-3 lg:flex ${showProjects ? "w-120.25" : "w-91.5"}`} onPointerLeave={() => setHovered(null)}>
            <div className={`relative grid h-9 w-full ${showProjects ? "grid-cols-4" : "grid-cols-3"}`}>
              <span
                aria-hidden="true"
                data-nav-indicator
                className={`pointer-events-none absolute inset-y-0 left-0 ${showProjects ? "w-1/4" : "w-1/3"} rounded-[11px] border border-border/60 bg-surface shadow-[0_1px_3px_rgba(17,19,24,0.05)] motion-safe:transition-[transform,opacity] motion-safe:duration-380 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] ${indicator < 0 ? "opacity-0" : "opacity-100"}`}
                style={{ transform: `translateX(${Math.max(0, indicator) * 100}%)` }}
              />
              {navigation.map(({ id, label, href, current }, index) => (
                <Link
                  key={id}
                  href={href}
                  aria-current={current}
                  onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(index); }}
                  onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) setFocused(index); }}
                  onBlur={() => setFocused(null)}
                  className={`relative flex h-9 items-center justify-center rounded-[11px] px-1 text-[13.5px] font-medium motion-safe:transition-colors motion-safe:duration-300 ${linkFocus} ${active === id ? "text-iris" : "text-foreground hover:text-iris"}`}
                >
                  {label}
                </Link>
              ))}
            </div>
          </nav>
          <Link
            href="/contacto"
            aria-current={pathname === "/contacto" ? "page" : undefined}
            className={`group hidden h-10.25 shrink-0 items-center gap-3 rounded-full bg-action px-5 font-display text-[15px] text-white hover:bg-graphite/90 motion-safe:transition-colors motion-safe:duration-300 lg:inline-flex ${linkFocus}`}
          >
            Iniciar proyecto <Arrow />
          </Link>
          <button
            ref={menuButton}
            type="button"
            className={`inline-flex size-10.5 shrink-0 items-center justify-center rounded-xl bg-soft hover:bg-iris-pale motion-safe:transition-colors motion-safe:duration-300 lg:hidden ${linkFocus}`}
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="grid gap-1.25" aria-hidden="true">
              <span className={`block h-[1.5px] w-4.5 rounded-full bg-foreground motion-safe:transition-[translate,rotate] motion-safe:duration-300 motion-safe:ease-out ${open ? "translate-y-[3.25px] rotate-45" : ""}`} />
              <span className={`block h-[1.5px] w-4.5 rounded-full bg-foreground motion-safe:transition-[translate,rotate] motion-safe:duration-300 motion-safe:ease-out ${open ? "translate-y-[-3.25px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>

      <div
        id="menu-movil"
        inert={!open}
        className={`absolute inset-x-4 top-full mx-auto mt-2.5 max-h-[calc(100dvh-104px)] max-w-155 origin-top overflow-y-auto overscroll-contain rounded-[20px] border border-border bg-surface p-3 shadow-[0_12px_36px_rgba(17,19,24,0.08)] motion-safe:transition-[opacity,translate,scale,visibility] motion-safe:duration-340 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${open ? "visible translate-y-0 scale-100 opacity-100" : "invisible pointer-events-none -translate-y-2 scale-[0.98] opacity-0"}`}
      >
        <nav aria-label="Móvil" className="grid gap-1">
          {navigation.map(({ id, label, href, current }) => (
            <Link
              key={id}
              href={href}
              aria-current={current}
              onClick={() => setOpen(false)}
              className={`flex min-h-12 items-center rounded-[11px] px-3 text-[16px] font-medium hover:bg-soft motion-safe:transition-colors motion-safe:duration-300 ${linkFocus} ${active === id ? "bg-soft text-iris" : "text-foreground"}`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <Link
          href="/contacto"
          aria-current={pathname === "/contacto" ? "page" : undefined}
          onClick={() => setOpen(false)}
          className={`group mt-2.5 flex min-h-11.5 items-center justify-center gap-3 rounded-full bg-action font-display text-[15px] text-white hover:bg-graphite/90 motion-safe:transition-colors motion-safe:duration-300 ${linkFocus}`}
        >
          Iniciar proyecto <Arrow />
        </Link>
      </div>
    </header>
  );
}
