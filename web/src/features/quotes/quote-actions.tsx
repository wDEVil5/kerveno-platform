"use client";

import { useActionState } from "react";
import { reviseQuote, setQuoteStatus, type QuoteActionState } from "./actions";
import type { QuoteStatus } from "./status";

const btn =
  "rounded-kv-sm border border-border px-4 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60";
const primary = "rounded-kv-sm bg-action px-4 py-2 text-sm font-medium text-surface disabled:opacity-60";

export function QuoteActions({ quoteId, status, isCurrent }: { quoteId: string; status: QuoteStatus; isCurrent: boolean }) {
  const [sState, sAction, sPending] = useActionState<QuoteActionState, FormData>(setQuoteStatus.bind(null, quoteId), {});
  const [rState, rAction, rPending] = useActionState<QuoteActionState, FormData>(
    () => reviseQuote(quoteId), {},
  );
  if (!isCurrent) return null;
  const msg = sState.message ?? rState.message;
  const ok = sState.message ? sState.ok : rState.ok;

  return (
    <div className="flex flex-col gap-3">
      {msg && <p role={ok ? "status" : "alert"} className={`text-sm ${ok ? "text-muted" : "text-red-600"}`}>{msg}</p>}
      <div className="flex flex-wrap gap-3">
        {status === "borrador" && (
          <form action={sAction}>
            <button name="to" value="enviada" disabled={sPending} className={primary}>Marcar como enviada</button>
          </form>
        )}
        {status === "enviada" && (
          <form action={sAction} className="flex flex-wrap gap-3">
            <button name="to" value="aceptada" disabled={sPending} className={primary}>Registrar aceptación</button>
            <button name="to" value="rechazada" disabled={sPending} className={btn}>Registrar rechazo</button>
            <button name="to" value="vencida" disabled={sPending} className={btn}>Marcar vencida</button>
          </form>
        )}
        {status !== "borrador" && (
          <form action={rAction}>
            <button disabled={rPending} className={btn}>Crear nueva revisión</button>
          </form>
        )}
      </div>
    </div>
  );
}
