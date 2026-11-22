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
