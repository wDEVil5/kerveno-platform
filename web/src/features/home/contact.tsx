"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { submitLead } from "@/features/leads/actions";
import type { LeadFormState } from "@/features/leads/validation";

/* eslint-disable @next/next/no-img-element */
const initial: LeadFormState = { status: "idle" };
const control = "w-full rounded-[10px] border border-border bg-white px-3.5 text-base text-graphite placeholder:text-muted focus-visible:outline-2 focus-visible:outline-iris aria-invalid:border-red-600";
const input = `min-h-12.5 ${control}`;
const titleLines = ["Hablemos de", "lo que sigue."] as const;
const titleLength = titleLines[0].length + titleLines[1].length;

function ContactHeading() {
  const heading = useRef<HTMLHeadingElement>(null);
  const [typed, setTyped] = useState(titleLength);

  useEffect(() => {
    const element = heading.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!element || reducedMotion.matches || !("IntersectionObserver" in window)) return;

    let timer = 0;
    const threshold = 0.35;
    const observer = new IntersectionObserver((entries) => {
      const entry = entries.at(-1);
      setTyped(0);
      if (!entry || entry.intersectionRatio < threshold) return;

      observer.disconnect();
      let characters = 0;
      timer = window.setInterval(() => {
        characters += 1;
        setTyped(characters);
        if (characters === titleLength) window.clearInterval(timer);
      }, 54);
    }, { threshold });

    function stop() {
      observer.disconnect();
      window.clearInterval(timer);
    }

    function handleMotionChange() {
      if (!reducedMotion.matches) return;
      stop();
      setTyped(titleLength);
    }

    observer.observe(element);
    reducedMotion.addEventListener("change", handleMotionChange);

    return () => {
      stop();
      reducedMotion.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <h2 ref={heading} id="contacto-title" aria-label={titleLines.join(" ")} className="font-display text-[38px] leading-[1.1] font-semibold tracking-[-0.035em] sm:text-[48px] lg:text-[clamp(44px,4.3vw,59px)]">
      {titleLines.map((line, index) => (
        <span key={line} aria-hidden="true" className="relative block">
          <span className="invisible">{line}</span>
          <span className="absolute inset-0">{line.slice(0, Math.max(0, typed - (index === 0 ? 0 : titleLines[0].length)))}</span>
        </span>
      ))}
    </h2>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className="text-[13px] font-semibold text-graphite">{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="text-[13px] text-red-700">{error}</p>}
    </div>
  );
}

export function Contact() {
  const [state, action, pending] = useActionState(submitLead, initial);
  const mountedAt = useRef<HTMLInputElement>(null);
  // Marca de tiempo para la trampa anti-spam; React vacía el formulario tras cada envío, por eso se repone.
  useEffect(() => {
    if (mountedAt.current) mountedAt.current.value = String(Date.now());
  }, [state]);

  const errors = state.errors ?? {};
  const value = (name: string) => state.values?.[name] ?? "";
  const fieldProps = (name: string) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <section id="contacto" aria-labelledby="contacto-title" className="scroll-mt-24 bg-night text-white">
      <div className="mx-auto grid max-w-146 gap-9 px-6 py-20 sm:max-w-154 sm:gap-12 sm:px-10 sm:py-24 lg:max-w-329 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:items-center lg:gap-[clamp(48px,7vw,112px)] lg:px-12 lg:py-28">
        <div>
          <ContactHeading />
          <p className="mt-5 max-w-107.5 text-[16px] leading-relaxed text-iris-soft sm:text-[17px] lg:mt-6">
            Cuéntanos qué quieres construir o mejorar. Te ayudamos a definir un camino claro, desde la primera conversación.
          </p>
        </div>

        <div className="w-full min-w-0 max-w-134 rounded-[20px] bg-white p-5 text-graphite sm:p-8 lg:justify-self-end lg:p-9">
          {state.status === "success" ? (
            <div role="status">
              <h3 className="font-display text-[22px] font-semibold">Recibimos tu solicitud</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">Revisaremos la información y responderemos por el canal indicado.</p>
            </div>
          ) : (
            <form action={action} noValidate aria-labelledby="contacto-form-title" aria-busy={pending} className="relative grid gap-5">
              <h3 id="contacto-form-title" className="font-display text-[22px] leading-tight font-semibold tracking-[-0.02em] sm:text-[24px]">Cuéntanos sobre tu proyecto</h3>
              {state.message && <p role="alert" className="rounded-[10px] border border-red-600 p-3 text-[13px] leading-5 text-red-700">{state.message}</p>}
              <Field id="name" label="Nombre" error={errors.name}>
                <input {...fieldProps("name")} required autoComplete="name" placeholder="Tu nombre" defaultValue={value("name")} className={input} />
              </Field>
              <Field id="email" label="Correo electrónico" error={errors.email}>
                <input {...fieldProps("email")} type="email" required autoComplete="email" placeholder="nombre@empresa.cl" defaultValue={value("email")} className={input} />
              </Field>
              <Field id="organization_name" label="Empresa (opcional)" error={errors.organization_name}>
                <input {...fieldProps("organization_name")} autoComplete="organization" placeholder="Nombre de tu negocio" defaultValue={value("organization_name")} className={input} />
              </Field>
              <Field id="need" label="¿Qué necesitas?" error={errors.need}>
                <textarea {...fieldProps("need")} required rows={4} placeholder="Describe tu idea o necesidad" defaultValue={value("need")} className={`${control} min-h-32 resize-y py-3`} />
              </Field>

              <input type="hidden" name="mounted_at" ref={mountedAt} />
              <div aria-hidden="true" className="sr-only">
                <label>No completar<input name="website" tabIndex={-1} autoComplete="off" /></label>
              </div>
              <div>
                <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[13px] leading-5 text-muted">
                  <input {...fieldProps("consent_contact")} type="checkbox" required defaultChecked={value("consent_contact") === "on"} className="mt-0.5 size-4.5 shrink-0 accent-iris focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris" />
                  <span>
                    He leído el <Link href="/privacidad" className="rounded-sm font-medium text-iris underline underline-offset-2 hover:text-graphite focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris">aviso de privacidad</Link> y autorizo que me contacten para responder a esta solicitud.
                  </span>
                </label>
                {errors.consent_contact && <p id="consent_contact-error" className="mt-1.5 text-[13px] text-red-700">{errors.consent_contact}</p>}
              </div>

              <button type="submit" disabled={pending} className="group flex min-h-13 w-full items-center justify-between gap-4 rounded-full bg-graphite px-5 text-[14px] font-semibold text-white transition-colors duration-300 hover:bg-graphite/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris disabled:opacity-60 motion-reduce:transition-none sm:w-auto sm:justify-self-center">
                {pending ? "Enviando…" : "Iniciar conversación"}
                <img src="/home/flecha-lavanda.svg" alt="" width={19} height={19} className="shrink-0 kv-arrow kv-arrow-e" />
              </button>

              <p className="text-center text-[13px] leading-relaxed text-muted">
                ¿Ya tienes un proyecto definido?{" "}
                <Link href="/contacto" className="group inline-flex min-h-11 items-center rounded-sm font-semibold text-iris transition-colors duration-300 hover:text-graphite hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris motion-reduce:transition-none">
                  Cuéntanos más <span aria-hidden="true" className="ml-0.5 kv-arrow kv-arrow-e">→</span>
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
