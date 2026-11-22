export const TIMELINES = [
  "Lo antes posible",
  "Entre 1 y 3 meses",
  "Más de 3 meses",
  "Sin fecha definida",
] as const;

export type LeadInput = {
  name: string;
  email: string;
  phone: string | null;
  organization_name: string | null;
  need: string;
  objective: string | null;
  timeline: string | null;
  budget_range: string | null;
  marketing: boolean;
};

export type LeadFormState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: Partial<Record<string, string>>;
  values?: Record<string, string>;
};

type Result = { ok: true; data: LeadInput } | { ok: false; errors: Record<string, string> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+()\-\s]{6,40}$/;

export function validateLead(raw: Record<string, string>): Result {
  const v = (k: string) => (raw[k] ?? "").trim();
  const errors: Record<string, string> = {};

  if (!v("name")) errors.name = "Indica tu nombre.";
  else if (v("name").length > 200) errors.name = "Es demasiado largo.";

  if (!v("email")) errors.email = "Indica un correo de contacto.";
  else if (v("email").length > 320 || !EMAIL.test(v("email"))) errors.email = "Revisa el formato del correo.";

  if (v("phone") && !PHONE.test(v("phone"))) errors.phone = "Revisa el número de teléfono.";
  if (v("organization_name").length > 200) errors.organization_name = "Es demasiado largo.";

  if (!v("need")) errors.need = "Cuéntanos qué necesitas.";
  else if (v("need").length > 4000) errors.need = "Máximo 4000 caracteres.";

  if (v("objective").length > 2000) errors.objective = "Máximo 2000 caracteres.";
  if (v("timeline") && !(TIMELINES as readonly string[]).includes(v("timeline"))) errors.timeline = "Opción no válida.";
  if (v("budget_range").length > 200) errors.budget_range = "Es demasiado largo.";
  if (raw.consent_contact !== "on") errors.consent_contact = "Necesitamos tu autorización para responderte.";

  if (Object.keys(errors).length) return { ok: false, errors };

  const opt = (k: string) => v(k) || null;
  return {
    ok: true,
    data: {
      name: v("name"),
      email: v("email").toLowerCase(),
      phone: opt("phone"),
      organization_name: opt("organization_name"),
      need: v("need"),
      objective: opt("objective"),
      timeline: opt("timeline"),
      budget_range: opt("budget_range"),
      marketing: raw.consent_marketing === "on",
    },
  };
}
