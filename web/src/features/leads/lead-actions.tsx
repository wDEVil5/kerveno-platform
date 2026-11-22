"use client";

import { useActionState } from "react";
import { addNote, changeStatus, type AdminActionState } from "./admin-actions";
import { LEAD_STATUSES, STATUS_LABEL, type LeadStatus } from "./status";

const field =
  "w-full rounded-kv-sm border border-border bg-surface px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-accent";
const button =
  "self-start rounded-kv-sm bg-action px-4 py-2 text-sm font-medium text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60";

function Message({ state }: { state: AdminActionState }) {
  if (!state.message) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-muted" : "text-red-600"}`}>
      {state.message}
    </p>
  );
}

export function StatusForm({ leadId, current }: { leadId: string; current: LeadStatus }) {
  const [state, action, pending] = useActionState(changeStatus.bind(null, leadId), {});
  return (
    <form key={current} action={action} className="flex flex-col gap-3">
      <label htmlFor="status" className="text-sm font-medium">Estado</label>
      <select key={state.values?.status ?? "ok"} id="status" name="status" defaultValue={state.values?.status ?? current} className={field}>
        {LEAD_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
      </select>
      <label htmlFor="status-note" className="text-sm font-medium">
        Motivo <span className="font-normal text-muted">(obligatorio para Perdido o Descartado)</span>
      </label>
      <textarea id="status-note" name="note" rows={2} defaultValue={state.values?.note} className={field} />
      <Message state={state} />
      <button type="submit" disabled={pending} className={button}>{pending ? "Guardando…" : "Cambiar estado"}</button>
    </form>
  );
}

export function NoteForm({ leadId }: { leadId: string }) {
  const [state, action, pending] = useActionState(addNote.bind(null, leadId), {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <label htmlFor="note" className="text-sm font-medium">Nota interna</label>
      <textarea id="note" name="note" rows={3} required defaultValue={state.values?.note} className={field} />
      <Message state={state} />
      <button type="submit" disabled={pending} className={button}>{pending ? "Guardando…" : "Agregar nota"}</button>
    </form>
  );
}
