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

import type { Tone } from "@/components/admin/ui";
import type { TabDef } from "@/lib/tabs";

export const LEAD_TONE: Record<LeadStatus, Tone> = {
  nuevo: "info", contactado: "neutral", diagnosticado: "neutral", cotizado: "neutral",
  ganado: "success", perdido: "danger", en_espera: "warning", descartado_spam: "neutral",
};

export const LEAD_TABS: TabDef[] = [
  { key: "todas", label: "Todas", statuses: null },
  { key: "nuevas", label: "Nuevas", statuses: ["nuevo"] },
  { key: "en_curso", label: "En curso", statuses: ["contactado", "diagnosticado", "cotizado", "en_espera"] },
  { key: "ganadas", label: "Ganadas", statuses: ["ganado"] },
  { key: "descartadas", label: "Descartadas", statuses: ["perdido", "descartado_spam"] },
];

// Siguiente paso natural de cada estado (se ofrece como acción de un clic en la ficha)
export const LEAD_NEXT: Partial<Record<LeadStatus, LeadStatus>> = {
  nuevo: "contactado", contactado: "diagnosticado", diagnosticado: "cotizado", cotizado: "ganado",
};

export const REASON_REQUIRED: readonly string[] = ["perdido", "descartado_spam"];
