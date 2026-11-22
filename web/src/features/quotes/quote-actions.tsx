"use client";

import { useActionState } from "react";
import { btn, btnPrimary } from "@/components/admin/ui";
import { reviseQuote, setQuoteStatus, type QuoteActionState } from "./actions";
import type { QuoteStatus } from "./status";

export function QuoteActions({ quoteId, status, isCurrent }: { quoteId: string; status: QuoteStatus; isCurrent: boolean }) {
  const [sState, sAction, sPending] = useActionState<QuoteActionState, FormData>(setQuoteStatus.bind(null, quoteId), {});
  const [rState, rAction, rPending] = useActionState<QuoteActionState, FormData>(() => reviseQuote(quoteId), {});
  if (!isCurrent) return <p className="text-sm text-muted">Esta revisión fue reemplazada y ya no admite cambios.</p>;
  const msg = sState.message ?? rState.message;
  const ok = sState.message ? sState.ok : rState.ok;

  return (
    <div className="flex flex-col gap-3">
      {status === "borrador" && (
        <form action={sAction}>
          <button name="to" value="enviada" disabled={sPending} className={`${btnPrimary} w-full`}>Marcar como enviada</button>
          <p className="mt-2 text-xs text-muted">Guarda el borrador antes. Una vez enviada, no se puede editar.</p>
        </form>
      )}
      {status === "enviada" && (
        <form action={sAction} className="flex flex-col gap-2">
          <button name="to" value="aceptada" disabled={sPending} className={btnPrimary}>Registrar aceptación</button>
          <button name="to" value="rechazada" disabled={sPending} className={btn}>Registrar rechazo</button>
          <button name="to" value="vencida" disabled={sPending} className={btn}>Marcar como vencida</button>
        </form>
      )}
      {status !== "borrador" && (
        <form action={rAction}>
          <button disabled={rPending} className={`${btn} w-full`}>Crear nueva revisión</button>
          <p className="mt-2 text-xs text-muted">Para cambiar el alcance o el precio: la versión actual queda en el historial.</p>
        </form>
      )}
      {msg && <p role={ok ? "status" : "alert"} className={`text-sm ${ok ? "text-muted" : "text-danger"}`}>{msg}</p>}
    </div>
  );
}
