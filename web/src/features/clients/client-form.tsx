"use client";

import { useActionState } from "react";
import { btnPrimary, field } from "@/components/admin/ui";
import { createClientAction, type ClientActionState } from "./actions";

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
    <form action={action} noValidate className="flex flex-col gap-4">
      {state.message && <p role="alert" className="rounded-kv-sm border border-danger p-3 text-sm text-danger">{state.message}</p>}
      {FIELDS.map(([k, label, required, type]) => (
        <div key={k} className="flex flex-col gap-1.5">
          <label htmlFor={k} className="text-sm font-medium">
            {label}{!required && <span className="font-normal text-muted"> · opcional</span>}
          </label>
          <input id={k} name={k} type={type} required={required} defaultValue={state.values?.[k]} className={field} />
        </div>
      ))}
      <button type="submit" disabled={pending} className={`${btnPrimary} self-start`}>{pending ? "Creando…" : "Crear cliente"}</button>
    </form>
  );
}
