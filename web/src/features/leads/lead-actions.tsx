"use client";

import { useActionState } from "react";
import { btn, btnPrimary, field } from "@/components/admin/ui";
import { addNote, changeStatus, type AdminActionState } from "./admin-actions";
import { LEAD_NEXT, LEAD_STATUSES, STATUS_LABEL, type LeadStatus } from "./status";

function Message({ state }: { state: AdminActionState }) {
  if (!state.message) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-muted" : "text-danger"}`}>
      {state.message}
    </p>
  );
}

// Acción de un clic: pasar al siguiente estado natural del embudo
function QuickAdvance({ leadId, next }: { leadId: string; next: LeadStatus }) {
  const [state, action, pending] = useActionState(changeStatus.bind(null, leadId), {});
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="status" value={next} />
      <button type="submit" disabled={pending} className={btnPrimary}>
        {pending ? "Guardando…" : `Marcar como ${STATUS_LABEL[next].toLowerCase()}`}
      </button>
      <Message state={state} />
    </form>
  );
}

function StatusForm({ leadId, current }: { leadId: string; current: LeadStatus }) {
  const [state, action, pending] = useActionState(changeStatus.bind(null, leadId), {});
  return (
    <form key={current} action={action} className="flex flex-col gap-3">
      <label htmlFor="status" className="sr-only">Nuevo estado</label>
      <select key={state.values?.status ?? "ok"} id="status" name="status" defaultValue={state.values?.status ?? current} className={field}>
        {LEAD_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
      </select>
      <label htmlFor="status-note" className="text-xs text-muted">Motivo (obligatorio para Perdido o Descartado)</label>
      <textarea id="status-note" name="note" rows={2} defaultValue={state.values?.note} className={field} />
      <Message state={state} />
      <button type="submit" disabled={pending} className={btn}>{pending ? "Guardando…" : "Cambiar estado"}</button>
    </form>
  );
}

export function NextStep({ leadId, current }: { leadId: string; current: LeadStatus }) {
  const next = LEAD_NEXT[current];
  return (
    <div className="flex flex-col gap-4">
      {next ? <QuickAdvance leadId={leadId} next={next} /> : <p className="text-sm text-muted">Esta oportunidad ya no tiene un siguiente paso automático.</p>}
      <details className="group">
        <summary className="cursor-pointer text-sm text-muted hover:text-foreground">Cambiar a otro estado…</summary>
        <div className="mt-3"><StatusForm leadId={leadId} current={current} /></div>
      </details>
    </div>
  );
}

export function NoteForm({ leadId }: { leadId: string }) {
  const [state, action, pending] = useActionState(addNote.bind(null, leadId), {});
  return (
    <form action={action} className="flex flex-col gap-2">
      <label htmlFor="note" className="sr-only">Nota interna</label>
      <textarea id="note" name="note" rows={2} required placeholder="Escribe una nota interna…" defaultValue={state.values?.note} className={field} />
      <div className="flex items-center justify-between gap-3">
        <Message state={state} />
        <button type="submit" disabled={pending} className={`${btn} ml-auto`}>{pending ? "Guardando…" : "Agregar nota"}</button>
      </div>
    </form>
  );
}
