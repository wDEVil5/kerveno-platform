"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ScrollReveal } from "@/components/site/scroll-reveal";
import { PageIntro } from "@/components/ui/page";
import type { PortfolioProject } from "@/features/projects/portfolio";
import { Ico } from "./ico";

/* eslint-disable @next/next/no-img-element */
const FILTERS = [
  ["todos", "Todos"],
  ["web", "Desarrollo web"],
  ["software", "Software"],
  ["diseno", "Diseño"],
  ["automatizacion", "Automatización"],
] as const;

type Filter = (typeof FILTERS)[number][0];

function projectContext(project: PortfolioProject) {
  if (project.kind === "concept") return "Concepto ilustrativo";
  if (project.kind === "own") return ["Proyecto propio", project.year].filter(Boolean).join(" · ");
  return [project.client ?? "Proyecto de cliente", project.year].filter(Boolean).join(" · ");
}

function ProjectVisual({ project, decorative = false }: { project: PortfolioProject; decorative?: boolean }) {
  const { src, alt, tone } = project.artwork;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[15px] ${tone === "dark" ? "bg-graphite" : "bg-soft"} ${decorative ? "aspect-638/209" : "aspect-video"}`}
    >
      {!src && <span className="absolute inset-0 grid place-items-center text-[13px] text-muted">Sin imagen</span>}
      {src && (
        <img
          src={src}
          alt={decorative ? "" : alt}
          className={`size-full ${decorative ? "object-cover" : "object-contain"}`}
          decoding="async"
        />
      )}
    </div>
  );
}

export function ProjectCard({ project, archive = false, featured = false, onOpen }: { project: PortfolioProject; archive?: boolean; featured?: boolean; onOpen?: () => void }) {
  const Title = archive ? "h2" : "h3";
  return (
    <li className={`group relative w-full min-w-0 rounded-[22px] border border-border bg-white p-3.5 transition-colors duration-300 hover:border-iris/40 motion-reduce:transition-none sm:p-4 ${featured ? "grid gap-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] md:items-center md:gap-8 md:p-5" : "flex flex-col"} ${archive && !featured ? "max-w-170 shadow-[0_10px_35px_rgba(34,29,63,0.04)]" : !featured && !archive ? "max-w-165 justify-self-center" : ""}`}>
      <div className={featured ? "w-full md:max-w-[36rem] md:justify-self-center" : undefined}>
        <ProjectVisual project={project} decorative={!featured} />
      </div>
      <div className={`flex flex-1 flex-col px-2 pb-2 ${featured ? "pt-2 sm:px-4 md:px-5 md:py-7" : "pt-5 sm:px-3 sm:pt-6 sm:pb-3"}`}>
        <p className="text-[13px] text-muted">{projectContext(project)}</p>
        <Title className={`mt-1.5 font-display text-[29px] leading-[1.12] font-semibold tracking-[-0.03em] ${archive ? "sm:text-[38px]" : "sm:text-[34px]"}`}>{project.name}</Title>
        <p className="mt-2.5 max-w-107.5 text-[15px] leading-relaxed text-muted sm:text-[16px]">{project.summary}</p>
        <div className="mt-auto pt-5">
          <button
            type="button"
            onClick={onOpen}
            aria-label={`${project.kind === "concept" ? "Ver concepto de" : "Ver proyecto"} ${project.name}`}
            aria-haspopup="dialog"
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-display text-[14px] font-semibold transition-colors after:absolute after:inset-0 after:rounded-[22px] after:content-[''] group-hover:text-iris focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-iris motion-reduce:transition-none"
          >
            {project.kind === "concept" ? "Ver concepto" : "Ver proyecto"}{" "}
            <Ico src="/home/arrow-ne.svg" size={15} className="brightness-0 opacity-75 kv-arrow kv-arrow-ne" />
          </button>
        </div>
      </div>
    </li>
  );
}

export function ProjectDetail({ project, animate = true, stacked = false }: { project: PortfolioProject; animate?: boolean; stacked?: boolean }) {
  return (
    <div className={`grid gap-7 ${animate ? "motion-safe:animate-[faq-view-enter_300ms_cubic-bezier(0.22,1,0.36,1)] " : ""}${stacked ? "" : "md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-start md:gap-9"}`}>
          <div>
            <ProjectVisual project={project} />
            <p className="mt-4 max-w-105 text-[15px] leading-relaxed text-muted">{project.summary}</p>
            {project.categoryLabel && <p className="mt-3 text-[13px] leading-relaxed text-muted">{project.categoryLabel}</p>}
            {project.kind !== "concept" && project.website && (
              <a href={project.website} target="_blank" rel="noopener noreferrer" aria-label={`Visitar el sitio de ${project.name}; se abre en una pestaña nueva`} className="group mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-iris focus-visible:outline-2 focus-visible:outline-iris">
                Ver sitio publicado <Ico src="/home/arrow-ne.svg" size={15} className="brightness-0 opacity-75 kv-arrow kv-arrow-ne" />
              </a>
            )}
          </div>
          <dl className="grid gap-5">
            <div>
              <dt className="font-display text-[17px] font-semibold">El desafío</dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-muted">{project.challenge}</dd>
            </div>
            <div className="border-t border-border/75 pt-5">
              <dt className="font-display text-[17px] font-semibold">{project.kind === "concept" ? "La propuesta" : "La solución"}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-muted">{project.solution}</dd>
            </div>
            {project.kind !== "concept" && project.outcome && (
              <div className="border-t border-border/75 pt-5">
                <dt className="font-display text-[17px] font-semibold">El resultado</dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-muted">{project.outcome}</dd>
              </div>
            )}
          </dl>
        </div>
  );
}

function ProjectModal({ project, onClose, onSwitch, contactHref }: {
  project: PortfolioProject;
  onClose: () => void;
  onSwitch?: () => void;
  contactHref: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [project.id]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="project-dialog-title"
      className="fixed inset-0 m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-250 flex-col overflow-hidden rounded-[22px] border border-border bg-white p-0 text-graphite shadow-[0_24px_80px_rgba(17,19,24,0.16)] open:flex backdrop:bg-graphite/40 backdrop:backdrop-blur-[3px] sm:max-h-[calc(100dvh-56px)] sm:w-[calc(100%-56px)]"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <header className="flex shrink-0 items-start justify-between gap-4 border-b border-border/75 px-5 py-5 sm:px-8 sm:py-6">
        <div>
          <p className="text-[13px] text-muted">{projectContext(project)}</p>
          <h2 id="project-dialog-title" className="mt-1 font-display text-[32px] leading-[1.1] font-semibold tracking-[-0.035em] sm:text-[42px]">{project.name}</h2>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalles"
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border text-[25px] leading-none transition-colors hover:bg-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris"
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>

      <div ref={contentRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8 sm:py-8">
        <ProjectDetail key={project.id} project={project} />
      </div>

      <footer className="flex shrink-0 flex-wrap items-center justify-center gap-2.5 border-t border-border/75 bg-white px-4 py-4 sm:gap-3 sm:px-8">
        {onSwitch && (
          <button type="button" onClick={onSwitch} className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-border px-4 text-[13px] font-medium transition-colors hover:bg-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris sm:px-6">
            {project.kind === "concept" ? "Ver otro concepto" : "Ver otro proyecto"}
          </button>
        )}
        <Link href={contactHref} onClick={onClose} className="inline-flex min-h-11 items-center justify-center rounded-full bg-action px-4 text-[13px] font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris sm:px-6">
          <span className="sm:hidden">Hablemos</span>
          <span className="hidden sm:inline">Hablemos de tu proyecto</span>
        </Link>
      </footer>
    </dialog>
  );
}

export function Projects({ projects, archive = false, hasMore = false }: {
  projects: readonly PortfolioProject[];
  archive?: boolean;
  hasMore?: boolean;
}) {
  const [filter, setFilter] = useState<Filter>("todos");
  const [selected, setSelected] = useState<PortfolioProject | null>(null);
  const hasClientCases = projects.some((project) => project.kind === "client");
  const hasOwnProjects = projects.some((project) => project.kind === "own");
  const hasRealProjects = hasClientCases || hasOwnProjects;
  const description = hasClientCases && hasOwnProjects
    ? "Una selección de proyectos desarrollados para clientes y proyectos propios de Kerveno."
    : hasClientCases
      ? "Una selección de proyectos desarrollados para clientes de Kerveno."
      : hasOwnProjects
        ? "Proyectos propios diseñados y desarrollados por Kerveno."
        : archive
          ? "Explora los conceptos de Kerveno y revisa el problema y las decisiones detrás de cada propuesta."
          : "Exploraciones de diseño y desarrollo que muestran cómo abordamos un proyecto.";
  const availableFilters = FILTERS.filter(([key]) => key === "todos" || projects.some((project) => project.categories.includes(key)));
  const shown = projects.filter((project) => filter === "todos" || project.categories.includes(filter));
  const modalProjects = archive ? shown : projects;
  const hasTwoColumns = archive ? projects.length > 1 : shown.length > 1;
  const resultLabel = `${shown.length} ${hasRealProjects ? "proyecto" : "concepto"}${shown.length === 1 ? "" : "s"}`;
  const closeModal = useCallback(() => setSelected(null), []);

  function switchProject() {
    setSelected((current) => {
      const index = modalProjects.findIndex((project) => project.id === current?.id);
      return modalProjects[(index + 1) % modalProjects.length];
    });
  }

  return (
    <section id="proyectos" aria-labelledby="projects-title" className={archive ? "scroll-mt-24" : "scroll-mt-24 bg-surface"}>
      <ScrollReveal className={archive ? "" : "mx-auto max-w-360 px-5 py-16 sm:px-8 sm:py-24 lg:px-[clamp(32px,5vw,80px)]"}>
        {archive ? (
          <PageIntro id="projects-title" title="Portafolio de Kerveno" lead={description} />
        ) : (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-end lg:gap-[clamp(32px,6vw,86px)]">
            <div>
              <h2 id="projects-title" className="max-w-170 text-balance font-display text-[34px] leading-[1.12] font-semibold tracking-[-0.035em] sm:text-[48px]">
                Diseño y tecnología en práctica.
              </h2>
            </div>
            <p className="max-w-102.5 text-[16px] leading-[1.65] text-pretty text-muted sm:text-[18px] lg:pb-1">
              {description}
            </p>
          </div>
        )}

        {availableFilters.length > 2 && projects.length > 1 && (
          <div className={archive ? "mt-9 flex flex-wrap items-center justify-between gap-4 border-y border-border py-3.5 sm:mt-12" : "mt-9 sm:mt-12"}>
            <div role="group" aria-label="Filtrar proyectos por categoría" className={archive ? "grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-2.5" : "flex flex-wrap gap-2.5"}>
              {availableFilters.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filter === key}
                  aria-controls="projects-list"
                  onClick={() => setFilter(key)}
                  className="min-h-11 cursor-pointer rounded-full border border-border px-4 font-display text-[14px] font-medium text-muted transition-colors duration-250 hover:border-iris/35 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris aria-pressed:border-graphite aria-pressed:bg-graphite aria-pressed:text-white motion-reduce:transition-none sm:px-5"
                >
                  {label}
                </button>
              ))}
            </div>
            {archive && <p role="status" className="text-[14px] tabular-nums text-muted">{resultLabel}</p>}
          </div>
        )}

        <ul id="projects-list" className={`mt-6 grid gap-6 sm:mt-8 lg:gap-8 ${hasTwoColumns ? "md:grid-cols-2" : ""}`}>
          {shown.map((project) => (
            <ProjectCard key={project.id} project={project} archive={archive} featured={projects.length === 1} onOpen={() => setSelected(project)} />
          ))}
        </ul>
        {hasMore && (
          <div className="mt-8 flex justify-center">
            <Link href="/proyectos" className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-iris">
              Ver portafolio completo <Ico src="/home/arrow-ne.svg" size={15} className="brightness-0 opacity-75 kv-arrow kv-arrow-ne" />
            </Link>
          </div>
        )}
      </ScrollReveal>

      {selected && <ProjectModal project={selected} onClose={closeModal} onSwitch={modalProjects.length > 1 ? switchProject : undefined} contactHref={archive ? "/contacto" : "/#contacto"} />}
    </section>
  );
}
