const fmt = new Intl.DateTimeFormat("es-CL", {
  timeZone: "America/Santiago", dateStyle: "short", timeStyle: "short",
});
export const formatDate = (iso: string) => fmt.format(new Date(iso));

// Fechas sin hora (YYYY-MM-DD): se reordenan como texto para evitar desfases de zona horaria.
export const formatDay = (ymd: string) => ymd.split("-").reverse().join("-");
