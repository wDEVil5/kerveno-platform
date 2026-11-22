"use client";

import { useActionState } from "react";
import {
  addProjectNote, changeProjectStatus, createProjectException, updateProject, type ProjectActionState,
} from "./actions";
import { nextStatuses, PROJECT_STATUS_LABEL, type ProjectStatus } from "./status";

const field =
  "w-full rounded-kv-sm border border-border bg-surface px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-accent";
const button =
  "self-start rounded-kv-sm bg-action px-4 py-2 text-sm font-medium text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60";

function Message({ state }: { state: ProjectActionState }) {
  if (!state.message) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-muted" : "text-red-600"}`}>
      {state.message}
    </p>
  );
}

export function ExceptionForm({ clients }: { clients: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<ProjectActionState, FormData>(createProjectException, {});
  const v = state.values ?? {};
  return (
    <form action={action} noValidate className="flex max-w-xl flex-col gap-4">
      <Message state={state} />
      <div className="flex flex-col gap-1">
        <label htmlFor="client_id" className="text-sm font-medium">Cliente</label>
        <select key={v.client_id ?? "x"} id="client_id" name="client_id" required defaultValue={v.client_id ?? ""} className={field}>
          <option value="" disabled>Selecciona un cliente…</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-medium">Nombre del proyecto</label>
        <input id="name" name="name" required defaultValue={v.name} className={field} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="due_at" className="text-sm font-medium">Entrega estimada <span className="font-normal text-muted">(opcional)</span></label>
        <input id="due_at" name="due_at" type="date" defaultValue={v.due_at} className={field} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="reason" className="text-sm font-medium">Motivo de la excepción</label>
        <textarea id="reason" name="reason" rows={3} required defaultValue={v.reason} className={field} />
        <p className="text-xs text-muted">Un proyecto normal nace de una cotización aceptada. Explica por qué este no.</p>
      </div>
      <button type="submit" disabled={pending} className={button}>{pending ? "Creando…" : "Crear proyecto"}</button>
    </form>
  );
}

export function ProjectStatusForm({ projectId, current }: { projectId: string; current: ProjectStatus }) {
  const [state, action, pending] = useActionState<ProjectActionState, FormData>(changeProjectStatus.bind(null, projectId), {});
  const options = nextStatuses(current);
  if (options.length === 0) return <p className="text-sm text-muted">Este proyecto está {PROJECT_STATUS_LABEL[current].toLowerCase()} y ya no admite cambios de estado.</p>;
  return (
    <form key={current} action={action} className="flex flex-col gap-3">
      <label htmlFor="status" className="text-sm font-medium">Cambiar estado</label>
      <select key={state.values?.status ?? "ok"} id="status" name="status" defaultValue={state.values?.status ?? options[0]} className={field}>
        {options.map((s) => <option key={s} value={s}>{PROJECT_STATUS_LABEL[s]}</option>)}
      </select>
      <label htmlFor="status-note" className="text-sm font-medium">
        Nota <span className="font-normal text-muted">(obligatoria para Bloqueado o Cancelado)</span>
      </label>
      <textarea id="status-note" name="note" rows={2} defaultValue={state.values?.note} className={field} />
      <Message state={state} />
      <button type="submit" disabled={pending} className={button}>{pending ? "Guardando…" : "Cambiar estado"}</button>
    </form>
  );
}

export function ProjectNoteForm({ projectId }: { projectId: string }) {
  const [state, action, pending] = useActionState<ProjectActionState, FormData>(addProjectNote.bind(null, projectId), {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <label htmlFor="note" className="text-sm font-medium">Nota de seguimiento</label>
      <textarea id="note" name="note" rows={3} required defaultValue={state.values?.note} className={field} />
      <Message state={state} />
      <button type="submit" disabled={pending} className={button}>{pending ? "Guardando…" : "Agregar nota"}</button>
    </form>
  );
}

export function ProjectEditForm({ projectId, name, dueAt }: { projectId: string; name: string; dueAt: string }) {
  const [state, action, pending] = useActionState<ProjectActionState, FormData>(updateProject.bind(null, projectId), {});
  return (
    <form key={`${name}|${dueAt}`} action={action} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <label htmlFor="pname" className="text-sm font-medium">Nombre</label>
        <input id="pname" name="name" required defaultValue={state.values?.name ?? name} className={field} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="pdue" className="text-sm font-medium">Entrega estimada</label>
        <input id="pdue" name="due_at" type="date" defaultValue={state.values?.due_at ?? dueAt} className={field} />
      </div>
      <Message state={state} />
      <button type="submit" disabled={pending} className={button}>{pending ? "Guardando…" : "Guardar datos"}</button>
    </form>
  );
}
