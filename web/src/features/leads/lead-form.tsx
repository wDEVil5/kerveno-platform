"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { submitLead } from "./actions";
import { TIMELINES, type LeadFormState } from "./validation";

const initial: LeadFormState = { status: "idle" };
const control = "w-full scroll-mt-28 rounded-[12px] border border-border bg-white px-3.5 text-base text-graphite placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-iris aria-[invalid=true]:border-red-600";
const input = `min-h-12 ${control}`;
const options = ["Desarrollo web", "Software a medida", "Automatización", "Necesito orientación"] as const;
const optionalFields = ["organization_name", "phone", "timeline", "budget_range"] as const;
const timelineLabel: Record<(typeof TIMELINES)[number], string> = {
  "Lo antes posible": "Lo antes posible",
  "Entre 1 y 3 meses": "1–3 meses",
  "Más de 3 meses": "Más de 3 meses",
  "Sin fecha definida": "Estoy explorando",
};

function Field({ id, label, error, optional, children }: {
  id: string; label: string; error?: string; optional?: boolean; children: ReactNode;
}) {
  return (
    <div className="grid min-w-0 content-start gap-2">
      <label htmlFor={id} className="text-[14px] font-semibold text-graphite">
        {label}{optional && <span className="font-normal text-muted"> (opcional)</span>}
      </label>
      {children}
      {error && <p id={`${id}-error`} className="text-[13px] text-red-700">{error}</p>}
    </div>
  );
}

export function LeadForm({ defaultObjective }: { defaultObjective?: string }) {
  const [state, action, pending] = useActionState(submitLead, initial);
  const form = useRef<HTMLFormElement>(null);
  const optionalDetails = useRef<HTMLDetailsElement>(null);
  const confirmation = useRef<HTMLDivElement>(null);
  const mountedAt = useRef<HTMLInputElement>(null);
  // Marca de tiempo para la trampa anti-spam; React vacía el formulario tras cada envío, por eso se repone.
  useEffect(() => {
    if (mountedAt.current) mountedAt.current.value = String(Date.now());
  }, [state]);

  useEffect(() => {
    if (state.status === "success") {
      confirmation.current?.focus();
    }

    if (state.status === "error") {
      if (optionalDetails.current && optionalFields.some((field) => state.errors?.[field])) {
        optionalDetails.current.open = true;
      }
      form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')?.focus();
    }
  }, [state]);

  if (state.status === "success") {
    return (
      <section aria-labelledby="project-confirmation-title" className="relative isolate flex min-h-[320px] flex-col items-start justify-center overflow-hidden rounded-[24px] border border-border bg-white p-6 shadow-[0_12px_40px_rgba(34,29,63,0.045)] sm:min-h-[390px] sm:p-10 lg:p-12">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{ background: "radial-gradient(ellipse at top left, rgb(93 75 224 / 7%), transparent 62%)" }} />
        <span aria-hidden="true" className="grid size-14 place-items-center rounded-full bg-iris-pale">
          <span className="grid size-8 place-items-center rounded-full bg-iris">
            <Image src="/home/ind-check.svg" width={16} height={16} alt="" />
          </span>
        </span>
        <div ref={confirmation} role="status" tabIndex={-1} className="mt-5 scroll-my-28 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-iris">
          <h2 id="project-confirmation-title" className="text-balance font-display text-[31px] leading-tight font-semibold tracking-[-0.035em] sm:text-[42px]">Recibimos tu solicitud.</h2>
          <p className="mt-3 max-w-[48ch] text-[16px] leading-relaxed text-muted">Revisaremos tu proyecto y te escribiremos al correo que indicaste para acordar el siguiente paso.</p>
        </div>
        <Link href="/" className="mt-7 inline-flex min-h-11 items-center justify-center rounded-full border border-border px-5 text-[14px] font-semibold text-graphite hover:bg-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris motion-safe:transition-colors motion-safe:duration-300">
          Volver al inicio
        </Link>
      </section>
    );
  }

  const errors = state.errors ?? {};
  const value = (key: string) => state.values?.[key] ?? "";
  // React resets the form after an action. Remount the choice controls when their defaults change.
  const objective = state.values?.objective ?? defaultObjective ?? "";
  const timeline = value("timeline");
  const errorAttributes = (key: string) => ({
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${key}-error` : undefined,
  });
  const fieldProps = (key: string) => ({ id: key, name: key, ...errorAttributes(key) });

  return (
    <form ref={form} action={action} noValidate aria-labelledby="project-form-title" aria-busy={pending} className="relative min-w-0 rounded-[24px] border border-border bg-white p-5 shadow-[0_12px_40px_rgba(34,29,63,0.045)] sm:p-8 lg:p-10">
      <h2 id="project-form-title" className="font-display text-[27px] leading-tight font-semibold tracking-[-0.025em] sm:text-[30px]">Tu solicitud</h2>

      {state.message && (
        <p role="alert" tabIndex={-1} className="mt-5 scroll-mt-28 rounded-[10px] border border-red-600 p-3 text-[13px] leading-5 text-red-700">
          {state.message}
        </p>
      )}

      <fieldset className="mt-7 min-w-0">
        <legend className="font-display text-[19px] font-semibold tracking-[-0.015em]">Datos de contacto</legend>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:gap-5">
          <Field id="name" label="Nombre" error={errors.name}>
            <input {...fieldProps("name")} required autoComplete="name" placeholder="Nombre completo" defaultValue={value("name")} className={input} />
          </Field>
          <Field id="email" label="Correo electrónico" error={errors.email}>
            <input {...fieldProps("email")} type="email" required autoComplete="email" placeholder="nombre@empresa.cl" defaultValue={value("email")} className={input} />
          </Field>
        </div>
      </fieldset>

      <div className="mt-8 border-t border-border pt-7">
        <fieldset className="min-w-0">
          <legend className="font-display text-[19px] font-semibold tracking-[-0.015em]">Tu proyecto</legend>
          <div className="mt-4 grid gap-5">
            <Field id="need" label="¿Qué necesitas?" error={errors.need}>
              <textarea {...fieldProps("need")} required rows={4} placeholder="Cuéntanos qué te gustaría construir o mejorar." defaultValue={value("need")} className={`${control} min-h-32 resize-y py-3`} />
            </Field>

            <fieldset key={objective} className="min-w-0">
              <legend className="text-[14px] font-semibold text-graphite">
                Tipo de solución <span className="font-normal text-muted">(opcional)</span>
              </legend>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {options.map((option) => (
                  <label key={option} className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[11px] border border-border px-3 py-2 text-[14px] leading-snug text-graphite hover:border-iris-soft has-[:checked]:border-iris-soft has-[:checked]:bg-iris-pale/60 motion-safe:transition-colors">
                    <input type="radio" name="objective" value={option} defaultChecked={objective === option} {...errorAttributes("objective")} className="size-4 shrink-0 scroll-mt-28 accent-iris focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris" />
                    {option}
                  </label>
                ))}
              </div>
              {errors.objective && <p id="objective-error" className="mt-2 text-[13px] text-red-700">{errors.objective}</p>}
            </fieldset>

            <details ref={optionalDetails} className="group rounded-[12px] border border-border">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-[12px] px-3.5 py-2.5 text-[14px] font-semibold text-graphite hover:bg-iris-pale/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris motion-safe:transition-colors [&::-webkit-details-marker]:hidden">
                <span>Empresa, teléfono, plazo y presupuesto <span className="font-normal text-muted">(opcional)</span></span>
                <span aria-hidden="true" className="relative grid size-4 shrink-0 place-items-center text-muted">
                  <span className="h-px w-3 rounded-full bg-current" />
                  <span className="absolute h-3 w-px rounded-full bg-current group-open:scale-y-0 motion-safe:transition-transform motion-safe:duration-300" />
                </span>
              </summary>

              <div className="grid gap-4 px-3.5 pt-2 pb-4 sm:grid-cols-2">
                <Field id="organization_name" label="Empresa" error={errors.organization_name}>
                  <input {...fieldProps("organization_name")} autoComplete="organization" placeholder="Empresa o proyecto" defaultValue={value("organization_name")} className={input} />
                </Field>
                <Field id="phone" label="Teléfono" error={errors.phone}>
                  <input {...fieldProps("phone")} type="tel" autoComplete="tel" placeholder="+56 9 1234 5678" defaultValue={value("phone")} className={input} />
                </Field>
                <Field id="timeline" label="Plazo orientativo" error={errors.timeline}>
                  <select {...fieldProps("timeline")} key={timeline} defaultValue={timeline} className={input}>
                    <option key="unspecified" value="">Sin indicar</option>
                    {TIMELINES.map((item) => <option key={item} value={item}>{timelineLabel[item]}</option>)}
                  </select>
                </Field>
                <Field id="budget_range" label="Presupuesto orientativo" error={errors.budget_range}>
                  <input {...fieldProps("budget_range")} placeholder="Prefiero conversarlo" defaultValue={value("budget_range")} className={input} />
                </Field>
              </div>
            </details>
          </div>
        </fieldset>
      </div>

      <div className="mt-7 grid gap-4 border-t border-border pt-5">
        <div>
          <label className="flex min-h-11 cursor-pointer items-start gap-2.5 text-[13px] leading-5 text-muted">
            <input {...fieldProps("consent_contact")} type="checkbox" required defaultChecked={value("consent_contact") === "on"} className="mt-0.5 size-[18px] shrink-0 scroll-mt-28 accent-iris focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris" />
            <span>He leído el <Link href="/privacidad" className="font-medium text-iris underline underline-offset-2 hover:text-graphite">aviso de privacidad</Link>. Autorizo el uso de estos datos para que me contacten en relación con mi solicitud.</span>
          </label>
          {errors.consent_contact && <p id="consent_contact-error" className="mt-1 text-[13px] text-red-700">{errors.consent_contact}</p>}
        </div>
        <label className="flex min-h-11 cursor-pointer items-start gap-2.5 text-[13px] leading-5 text-muted">
          <input type="checkbox" name="consent_marketing" defaultChecked={value("consent_marketing") === "on"} className="mt-0.5 size-[18px] shrink-0 accent-iris focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris" />
          <span>Quiero recibir novedades de Kerveno (opcional).</span>
        </label>
      </div>

      <input type="hidden" name="mounted_at" ref={mountedAt} />
      <div aria-hidden="true" className="sr-only">
        <label>No completar<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <button type="submit" disabled={pending} className="mt-3 flex min-h-[52px] w-full items-center justify-between gap-4 rounded-full bg-graphite px-5 text-[14px] font-semibold text-white hover:bg-graphite/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris disabled:opacity-60 motion-safe:transition-colors motion-safe:duration-300">
        {pending ? "Enviando…" : "Enviar solicitud"}<span aria-hidden="true" className="text-[17px]">↗</span>
      </button>
    </form>
  );
}
