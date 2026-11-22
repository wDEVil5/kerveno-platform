"use client";

import { useActionState } from "react";
import { btn, btnPrimary, field } from "@/components/admin/ui";
import {
  addProjectNote, changeProjectStatus, createProjectException, updateProject, type ProjectActionState,
} from "./actions";
import { nextStatuses, PROJECT_NEXT, PROJECT_NEXT_LABEL, PROJECT_STATUS_LABEL, type ProjectStatus } from "./status";

function Message({ state }: { state: ProjectActionState }) {
  if (!state.message) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-muted" : "text-danger"}`}>
      {state.message}
    </p>
  );
}

export function ExceptionForm({ clients }: { clients: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<ProjectActionState, FormData>(createProjectException, {});
  const v = state.values ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <Message state={state} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="client_id" className="text-sm font-medium">Cliente</label>
        <select key={v.client_id ?? "x"} id="client_id" name="client_id" required defaultValue={v.client_id ?? ""} className={field}>
          <option value="" disabled>Selecciona un cliente…</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-medium">Nombre del proyecto</label>
        <input id="name" name="name" required defaultValue={v.name} className={field} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="due_at" className="text-sm font-medium">Entrega estimada <span className="font-normal text-muted">· opcional</span></label>
        <input id="due_at" name="due_at" type="date" defaultValue={v.due_at} className={field} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="reason" className="text-sm font-medium">Motivo de la excepción</label>
        <textarea id="reason" name="reason" rows={3} required defaultValue={v.reason} className={field} />
        <p className="text-xs text-muted">Un proyecto normal nace de una cotización aceptada. Explica por qué este no.</p>
      </div>
      <button type="submit" disabled={pending} className={`${btnPrimary} self-start`}>{pending ? "Creando…" : "Crear proyecto"}</button>
    </form>
  );
}

function QuickAdvance({ projectId, current, next }: { projectId: string; current: ProjectStatus; next: ProjectStatus }) {
  const [state, action, pending] = useActionState(changeProjectStatus.bind(null, projectId), {});
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="status" value={next} />
      <button type="submit" disabled={pending} className={btnPrimary}>
        {pending ? "Guardando…" : (PROJECT_NEXT_LABEL[current] ?? `Pasar a ${PROJECT_STATUS_LABEL[next].toLowerCase()}`)}
      </button>
      <Message state={state} />
    </form>
  );
}

function StatusForm({ projectId, current }: { projectId: string; current: ProjectStatus }) {
  const [state, action, pending] = useActionState<ProjectActionState, FormData>(changeProjectStatus.bind(null, projectId), {});
  const options = nextStatuses(current);
  return (
    <form key={current} action={action} className="flex flex-col gap-3">
      <label htmlFor="status" className="sr-only">Nuevo estado</label>
      <select key={state.values?.status ?? "ok"} id="status" name="status" defaultValue={state.values?.status ?? options[0]} className={field}>
        {options.map((s) => <option key={s} value={s}>{PROJECT_STATUS_LABEL[s]}</option>)}
      </select>
      <label htmlFor="status-note" className="text-xs text-muted">Nota (obligatoria para Bloqueado o Cancelado)</label>
      <textarea id="status-note" name="note" rows={2} defaultValue={state.values?.note} className={field} />
      <Message state={state} />
      <button type="submit" disabled={pending} className={btn}>{pending ? "Guardando…" : "Cambiar estado"}</button>
    </form>
  );
}

export function ProjectNextStep({ projectId, current }: { projectId: string; current: ProjectStatus }) {
  const options = nextStatuses(current);
  if (options.length === 0) {
    return <p className="text-sm text-muted">Este proyecto está {PROJECT_STATUS_LABEL[current].toLowerCase()} y ya no admite cambios de estado.</p>;
  }
  const next = PROJECT_NEXT[current];
  return (
    <div className="flex flex-col gap-4">
      {next && <QuickAdvance projectId={projectId} current={current} next={next} />}
      {current === "bloqueado" && <p className="text-sm text-muted">Está bloqueado. Elige a qué etapa vuelve cuando se resuelva.</p>}
      <details open={!next}>
        <summary className="cursor-pointer text-sm text-muted hover:text-foreground">{next ? "Otras opciones…" : "Cambiar estado"}</summary>
        <div className="mt-3"><StatusForm projectId={projectId} current={current} /></div>
      </details>
    </div>
  );
}

export function ProjectNoteForm({ projectId }: { projectId: string }) {
  const [state, action, pending] = useActionState<ProjectActionState, FormData>(addProjectNote.bind(null, projectId), {});
  return (
    <form action={action} className="flex flex-col gap-2">
      <label htmlFor="note" className="sr-only">Nota de seguimiento</label>
      <textarea id="note" name="note" rows={2} required placeholder="Escribe una nota de seguimiento…" defaultValue={state.values?.note} className={field} />
      <div className="flex items-center justify-between gap-3">
        <Message state={state} />
        <button type="submit" disabled={pending} className={`${btn} ml-auto`}>{pending ? "Guardando…" : "Agregar nota"}</button>
      </div>
    </form>
  );
}

export function ProjectEditForm({ projectId, name, dueAt }: { projectId: string; name: string; dueAt: string }) {
  const [state, action, pending] = useActionState<ProjectActionState, FormData>(updateProject.bind(null, projectId), {});
  return (
    <form key={`${name}|${dueAt}`} action={action} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="pname" className="text-sm font-medium">Nombre</label>
        <input id="pname" name="name" required defaultValue={state.values?.name ?? name} className={field} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="pdue" className="text-sm font-medium">Entrega estimada</label>
        <input id="pdue" name="due_at" type="date" defaultValue={state.values?.due_at ?? dueAt} className={field} />
      </div>
      <Message state={state} />
      <button type="submit" disabled={pending} className={`${btn} self-start`}>{pending ? "Guardando…" : "Guardar datos"}</button>
    </form>
  );
}
