"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris";
const control = `min-h-10 rounded-md px-2.5 text-[13px] font-medium text-muted hover:text-foreground aria-pressed:bg-surface aria-pressed:font-semibold aria-pressed:text-foreground aria-pressed:shadow-[0_1px_4px_rgba(17,19,24,0.1)] aria-disabled:cursor-default aria-disabled:opacity-65 motion-safe:transition-colors sm:px-3 ${focus}`;
const selector = "inline-flex flex-wrap items-center rounded-lg bg-soft p-1";

function Preview({ label, controls, children }: { label: string; controls?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-[14px] border border-border bg-surface shadow-[0_12px_36px_-20px_rgba(17,19,24,0.22)]">
      <div className="flex min-h-[68px] flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-6">
        <p className="flex items-center gap-2.5 text-[14px] font-semibold">
          <span aria-hidden="true" className="size-3 shrink-0 rounded-[3px] border border-muted/65 bg-soft" />
          {label}
        </p>
        {controls}
      </div>
      {children}
    </div>
  );
}

export function WebPreview() {
  const [mobile, setMobile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  function setViewport(isMobile: boolean) {
    setMobile(isMobile);
    setMenuOpen(false);
  }

  return (
    <Preview
      label="Sitio de ejemplo"
      controls={(
        <div role="group" aria-label="Tamaño de pantalla" className={selector}>
          <button type="button" aria-pressed={!mobile} onClick={() => setViewport(false)} className={control}>Escritorio</button>
          <button type="button" aria-pressed={mobile} onClick={() => setViewport(true)} className={control}>Móvil</button>
        </div>
      )}
    >
      <div className="service-demo-grid grid min-h-[342px] place-items-center rounded-b-[13px] p-3.5 sm:min-h-[388px] sm:p-7">
        <div className={`@container w-full rounded-[10px] border border-border bg-surface shadow-[0_10px_28px_-20px_rgba(17,19,24,0.32)] motion-safe:transition-[max-width] motion-safe:duration-[480ms] motion-safe:ease-out ${mobile ? "max-w-[250px]" : "max-w-[640px]"}`}>
          <div className="relative flex min-h-12 flex-wrap items-center justify-between gap-2 border-b border-border px-3 sm:px-4">
            <p className="font-display text-[14px] font-bold tracking-tight">Estudio Linde<span className="text-iris">.</span></p>
            <button type="button" aria-expanded={menuOpen} aria-controls="sample-site-nav" onClick={() => setMenuOpen(!menuOpen)} className={`min-h-9 rounded-sm px-1 text-[12px] font-medium text-muted @min-[370px]:hidden ${focus}`}>
              {menuOpen ? "Cerrar" : "Menú"}
            </button>
            <ul id="sample-site-nav" role="list" className={`${menuOpen ? "flex" : "hidden"} w-full flex-wrap gap-x-3 gap-y-1 pb-3 text-[11px] font-medium text-muted @min-[370px]:flex @min-[370px]:w-auto @min-[370px]:pb-0`}>
              <li>Enfoque</li>
              <li>Proyectos</li>
              <li>Contacto</li>
            </ul>
          </div>

          <div className="grid items-center gap-4 p-4 @min-[370px]:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] @min-[370px]:gap-5 @min-[370px]:p-5">
            <div>
              <p className="font-display text-[clamp(1.3rem,3.05cqw,1.9rem)] leading-[1.12] font-semibold tracking-[-0.04em]">Arquitectura para habitar mejor.</p>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">Diseño de viviendas y espacios de trabajo.</p>
            </div>
            <div aria-hidden="true" className="relative grid min-h-[94px] place-items-center overflow-hidden rounded-md border border-border bg-soft @min-[370px]:min-h-[142px]">
              <div className="absolute inset-x-0 bottom-[23%] border-t border-border" />
              <div className="absolute bottom-[23%] flex h-[55%] w-[68%] items-end">
                <span className="h-[72%] flex-1 border border-muted/35 bg-surface" />
                <span className="-ml-px grid h-full flex-[1.45] grid-cols-2 items-end gap-1.5 border border-muted/35 bg-iris-pale/75 p-[12%] pb-0">
                  <span className="h-[82%] border border-b-0 border-muted/35 bg-surface/80" />
                  <span className="h-[82%] border border-b-0 border-muted/35 bg-surface/80" />
                </span>
                <span className="-ml-px h-[46%] flex-[0.7] border border-muted/35 bg-surface" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Preview>
  );
}

const TASKS = [
  { id: "OPS-21", title: "Confirmar solicitud", owner: "Atención", done: false },
  { id: "OPS-22", title: "Actualizar inventario", owner: "Operaciones", done: true },
  { id: "OPS-23", title: "Preparar entrega", owner: "Despacho", done: false },
];
const VIEWS = [["all", "Todas"], ["pending", "Pendientes"], ["done", "Listas"]] as const;
type View = (typeof VIEWS)[number][0];

export function SoftwarePreview() {
  const [view, setView] = useState<View>("all");
  const [tasks, setTasks] = useState(TASKS);
  const currentFilter = useRef<HTMLButtonElement>(null);
  const visible = tasks.filter((task) => view === "all" || task.done === (view === "done"));
  const doneCount = tasks.filter((task) => task.done).length;

  function toggleTask(id: string) {
    if (view !== "all") currentFilter.current?.focus();
    setTasks((items) => items.map((task) => task.id === id ? { ...task, done: !task.done } : task));
  }

  return (
    <Preview
      label="Panel de operaciones"
      controls={(
        <div role="group" aria-label="Filtrar tareas" className={selector}>
          {VIEWS.map(([id, label]) => (
            <button key={id} ref={view === id ? currentFilter : null} type="button" aria-pressed={view === id} onClick={() => setView(id)} className={control}>{label}</button>
          ))}
        </div>
      )}
    >
      <div className="min-h-[300px] px-4 pb-5 sm:px-6">
        <div className="flex justify-between gap-3 border-b border-border py-3 text-[12px] font-medium text-muted">
          <span>Tarea y equipo responsable</span>
          <span>Estado</span>
        </div>
        <ul role="list" className="divide-y divide-border">
          {visible.map(({ id, title, owner, done }) => (
            <li key={id} className="flex min-h-[67px] items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-[14px] leading-tight font-semibold">{title}</p>
                <p className="mt-1 text-[12px] text-muted">{owner}</p>
              </div>
              <button
                type="button"
                aria-label={`Tarea lista: ${title}`}
                aria-pressed={done}
                onClick={() => toggleTask(id)}
                className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-md border px-2 text-[12px] leading-none font-medium motion-safe:transition-colors sm:px-3 ${focus} ${done ? "border-iris/25 bg-iris-pale/55 text-iris hover:bg-iris-pale" : "border-border text-foreground hover:bg-soft"}`}
              >
                <span aria-hidden="true" className="w-3 text-center">{done ? "✓" : "○"}</span>
                {done ? "Lista" : "Marcar lista"}
              </button>
            </li>
          ))}
        </ul>
        {visible.length === 0 && <p className="py-6 text-[14px] text-muted">No hay tareas en este estado.</p>}
        <p role="status" className="border-t border-border pt-3 text-[13px] text-muted">
          <span className="font-semibold tabular-nums text-foreground">{doneCount} de {tasks.length}</span> tareas listas
        </p>
      </div>
    </Preview>
  );
}

const FLOW = [
  "Recibir",
  "Validar",
  "Registrar",
  "Avisar",
] as const;

const SAMPLES = [
  { id: "valid", label: "Completa", email: "taller@ejemplo.test" },
  { id: "incomplete", label: "Sin correo", email: "" },
] as const;
type Sample = (typeof SAMPLES)[number];

export function AutomationPreview() {
  const [sample, setSample] = useState<Sample>(SAMPLES[0]);
  const [stage, setStage] = useState(-1);
  const needsReview = !sample.email;
  const endStage = needsReview ? 2 : FLOW.length;
  const running = stage >= 0 && stage < endStage;
  const finished = stage === endStage;
  const result = needsReview
    ? "En revisión. Falta el correo de contacto."
    : "Solicitud SOL-018 registrada. Aviso preparado para Ventas.";

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setStage(stage + 1), 680);
    return () => window.clearTimeout(timer);
  }, [running, stage]);

  function chooseSample(next: Sample) {
    if (running || next === sample) return;
    setSample(next);
    setStage(-1);
  }

  function run() {
    if (running) return;
    setStage(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? endStage : 0);
  }

  return (
    <Preview label="Simulación de solicitudes" controls={(
      <div role="group" aria-label="Datos de la solicitud" className={selector}>
        {SAMPLES.map((item) => (
          <button key={item.id} type="button" aria-pressed={item === sample} aria-disabled={running || undefined} onClick={() => chooseSample(item)} className={control}>{item.label}</button>
        ))}
      </div>
    )}>
      <div className="service-demo-grid @container px-4 py-5 sm:px-6 sm:py-6">
        <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]">
          <div className="flex flex-wrap gap-x-1.5"><dt className="text-muted">Solicitud</dt><dd className="font-semibold">Cotización de catálogo</dd></div>
          <div className="flex flex-wrap gap-x-1.5"><dt className="text-muted">Correo</dt><dd className="font-medium">{sample.email || "Sin ingresar"}</dd></div>
        </dl>

        <ol role="list" aria-label="Pasos del flujo" className="mt-5 grid gap-3 @min-[420px]:grid-cols-4 sm:mt-7">
          {FLOW.map((label, index) => {
            const active = running && index === stage;
            const review = finished && needsReview && index === 1;
            const complete = index < stage && !review;
            const skipped = finished && needsReview && index >= endStage;

            return (
              <li
                key={label}
                aria-current={active ? "step" : undefined}
                className={`relative flex min-h-14 items-center gap-2.5 rounded-[10px] border bg-surface px-3 py-2.5 @min-[420px]:min-h-[103px] @min-[420px]:flex-col @min-[420px]:items-start @min-[420px]:justify-center last:after:hidden after:pointer-events-none after:absolute after:left-[25px] after:top-full after:h-[13px] after:w-px after:bg-border @min-[420px]:after:top-1/2 @min-[420px]:after:left-full @min-[420px]:after:h-px @min-[420px]:after:w-[13px] motion-safe:transition-colors motion-safe:duration-400 ${active ? "border-iris/60 bg-iris-pale/60" : "border-border"} ${complete ? "after:bg-iris/70" : ""}`}
              >
                <span aria-hidden="true" className={`grid size-6 shrink-0 place-items-center rounded-md border text-[12px] font-semibold tabular-nums motion-safe:transition-colors motion-safe:duration-400 ${review ? "border-warning/35 bg-warning/10 text-warning" : complete ? "border-iris/25 bg-iris-pale text-iris" : "border-border bg-soft text-muted"}`}>
                  {review ? "!" : complete ? "✓" : skipped ? "–" : index + 1}
                </span>
                <span className={`text-[13px] font-semibold ${skipped ? "text-muted" : ""}`}>
                  {label}
                  <span className="sr-only">{review ? ", requiere revisión" : complete ? ", completado" : skipped ? ", omitido" : ""}</span>
                </span>
              </li>
            );
          })}
        </ol>

        <div className="mt-5 flex min-h-[62px] items-center gap-3 border-t border-border pt-3 sm:mt-6">
          <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${finished && needsReview ? "bg-warning" : stage >= 0 ? "bg-iris" : "bg-muted/55"}`} />
          <p role="status" className="text-[13px] leading-relaxed text-muted">
            {finished ? result : running ? `${FLOW[stage]} · Paso ${stage + 1} de ${FLOW.length}` : "A la espera de una solicitud."}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-border px-4 py-3 sm:px-6">
        <p className="text-[12px] text-muted">Datos de prueba · ejecución local</p>
        <button
          type="button"
          aria-disabled={running || undefined}
          onClick={run}
          className={`inline-flex min-h-11 items-center gap-2 rounded-full bg-action px-4 text-[13px] font-semibold text-white hover:bg-graphite/90 aria-disabled:cursor-default aria-disabled:opacity-60 motion-safe:transition-colors ${focus}`}
        >
          <span aria-hidden="true" className="ml-0.5 inline-block border-y-[4px] border-l-[6px] border-y-transparent border-l-current" />
          {running ? "Ejecutando…" : finished ? "Volver a ejecutar" : "Ejecutar simulación"}
        </button>
      </div>
    </Preview>
  );
}
