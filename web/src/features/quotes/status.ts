export const QUOTE_STATUSES = ["borrador", "enviada", "aceptada", "rechazada", "vencida"] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

export const QUOTE_STATUS_LABEL: Record<QuoteStatus, string> = {
  borrador: "Borrador",
  enviada: "Enviada",
  aceptada: "Aceptada",
  rechazada: "Rechazada",
  vencida: "Vencida",
};
export const CURRENCIES = ["CLP", "USD"] as const;

import type { Tone } from "@/components/admin/ui";
import type { TabDef } from "@/lib/tabs";

export const QUOTE_TONE: Record<QuoteStatus, Tone> = {
  borrador: "neutral", enviada: "info", aceptada: "success", rechazada: "danger", vencida: "warning",
};

export const QUOTE_TABS: TabDef[] = [
  { key: "todas", label: "Todas", statuses: null },
  { key: "borradores", label: "Borradores", statuses: ["borrador"] },
  { key: "enviadas", label: "Enviadas", statuses: ["enviada"] },
  { key: "aceptadas", label: "Aceptadas", statuses: ["aceptada"] },
  { key: "cerradas", label: "Cerradas", statuses: ["rechazada", "vencida"] },
];
