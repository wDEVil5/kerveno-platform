export const LEAD_STATUSES = [
  "nuevo", "contactado", "diagnosticado", "cotizado", "ganado", "perdido", "en_espera", "descartado_spam",
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const STATUS_LABEL: Record<LeadStatus, string> = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  diagnosticado: "Diagnosticado",
  cotizado: "Cotizado",
  ganado: "Ganado",
  perdido: "Perdido",
  en_espera: "En espera",
  descartado_spam: "Descartado (spam)",
};

export const REASON_REQUIRED: readonly string[] = ["perdido", "descartado_spam"];
