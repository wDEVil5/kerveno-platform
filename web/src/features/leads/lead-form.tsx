"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { submitLead } from "./actions";
import { TIMELINES, type LeadFormState } from "./validation";

const initial: LeadFormState = { status: "idle" };
const input =
  "w-full rounded-kv-sm border border-border bg-surface px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-accent aria-[invalid=true]:border-red-600";

function Field({ id, label, error, optional, children }: {
  id: string; label: string; error?: string; optional?: boolean; children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {optional && <span className="font-normal text-muted"> (opcional)</span>}
      </label>
      {children}
      {error && <p id={`${id}-error`} className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

export function LeadForm() {
  const [state, action, pending] = useActionState(submitLead, initial);
  const mountedAt = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (mountedAt.current) mountedAt.current.value = String(Date.now());
  }, []);

  if (state.status === "success") {
    return (
      <div role="status" className="rounded-kv-md border border-border bg-surface p-6">
        <h2 className="font-display text-2xl font-bold">Recibimos tu solicitud</h2>
        <p className="mt-2 text-muted">Revisaremos la información y responderemos por el canal indicado.</p>
      </div>
    );
  }

  const e = state.errors ?? {};
  const val = (k: string) => state.values?.[k] ?? "";
  const a11y = (k: string) => ({
    id: k, name: k, "aria-invalid": e[k] ? true : undefined,
    "aria-describedby": e[k] ? `${k}-error` : undefined,
  });

  return (
    <form action={action} noValidate className="flex flex-col gap-5">
      {state.message && <p role="alert" className="rounded-kv-sm border border-red-600 p-3 text-sm">{state.message}</p>}

      <Field id="name" label="Nombre" error={e.name}>
        <input {...a11y("name")} required autoComplete="name" defaultValue={val("name")} className={input} />
      </Field>
      <Field id="email" label="Correo de contacto" error={e.email}>
        <input {...a11y("email")} type="email" required autoComplete="email" defaultValue={val("email")} className={input} />
      </Field>
      <Field id="phone" label="Teléfono" optional error={e.phone}>
        <input {...a11y("phone")} type="tel" autoComplete="tel" defaultValue={val("phone")} className={input} />
      </Field>
      <Field id="organization_name" label="Empresa" optional error={e.organization_name}>
        <input {...a11y("organization_name")} autoComplete="organization" defaultValue={val("organization_name")} className={input} />
      </Field>
      <Field id="need" label="¿Qué necesitas?" error={e.need}>
        <textarea {...a11y("need")} required rows={5} defaultValue={val("need")} className={input} />
      </Field>
      <Field id="objective" label="¿Qué quieres lograr?" optional error={e.objective}>
        <textarea {...a11y("objective")} rows={3} defaultValue={val("objective")} className={input} />
      </Field>
      <Field id="timeline" label="Plazo orientativo" optional error={e.timeline}>
        <select {...a11y("timeline")} defaultValue={val("timeline")} className={input}>
          <option value="">Prefiero conversarlo</option>
          {TIMELINES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </Field>
      <Field id="budget_range" label="Presupuesto orientativo" optional error={e.budget_range}>
        <input {...a11y("budget_range")} defaultValue={val("budget_range")} className={input} />
      </Field>

      {/* Trampas anti-spam */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>No completar<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <input ref={mountedAt} type="hidden" name="mounted_at" />

      <fieldset className="flex flex-col gap-3">
        <legend className="sr-only">Autorizaciones</legend>
        <div>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="consent_contact" aria-invalid={e.consent_contact ? true : undefined}
              aria-describedby={e.consent_contact ? "consent_contact-error" : undefined} className="mt-1" />
            <span>
              Autorizo que Kerveno use mis datos para responder esta solicitud. Lee el{" "}
              <Link href="/privacidad" className="underline">aviso de privacidad</Link>.
            </span>
          </label>
          {e.consent_contact && <p id="consent_contact-error" className="mt-1 text-sm text-red-600">{e.consent_contact}</p>}
        </div>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="consent_marketing" className="mt-1" />
          <span>Quiero recibir novedades de Kerveno (opcional).</span>
        </label>
      </fieldset>

      <button type="submit" disabled={pending}
        className="self-start rounded-kv-sm bg-action px-5 py-2.5 font-medium text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60">
        {pending ? "Enviando…" : "Enviar solicitud"}
      </button>
    </form>
  );
}
