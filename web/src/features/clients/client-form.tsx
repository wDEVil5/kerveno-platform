"use client";

import { useActionState } from "react";
import { createClientAction, type ClientActionState } from "./actions";

const field =
  "w-full rounded-kv-sm border border-border bg-surface px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-accent";

const FIELDS = [
  ["name", "Nombre", true, "text"],
  ["company_name", "Empresa", false, "text"],
  ["main_contact", "Contacto principal", false, "text"],
  ["email", "Correo", false, "email"],
  ["phone", "Teléfono", false, "tel"],
] as const;

export function ClientForm() {
  const [state, action, pending] = useActionState<ClientActionState, FormData>(createClientAction, {});
  return (
    <form action={action} noValidate className="flex max-w-lg flex-col gap-4">
      {state.message && <p role="alert" className="rounded-kv-sm border border-red-600 p-3 text-sm">{state.message}</p>}
      {FIELDS.map(([k, label, required, type]) => (
        <div key={k} className="flex flex-col gap-1">
          <label htmlFor={k} className="text-sm font-medium">
            {label}{!required && <span className="font-normal text-muted"> (opcional)</span>}
          </label>
          <input id={k} name={k} type={type} required={required} defaultValue={state.values?.[k]} className={field} />
        </div>
      ))}
      <button type="submit" disabled={pending}
        className="self-start rounded-kv-sm bg-action px-5 py-2.5 font-medium text-surface disabled:opacity-60">
        {pending ? "Creando…" : "Crear cliente"}
      </button>
    </form>
  );
}
