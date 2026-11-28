const fmt = new Intl.DateTimeFormat("es-CL", {
  timeZone: "America/Santiago", dateStyle: "short", timeStyle: "short",
});
export const formatDate = (iso: string) => fmt.format(new Date(iso));

// Fechas sin hora (YYYY-MM-DD): se reordenan como texto para evitar desfases de zona horaria.
export const formatDay = (ymd: string) => ymd.split("-").reverse().join("-");

// Solo el día (DD-MM-AAAA) de una fecha con hora, en horario de Chile.
const dayFmt = new Intl.DateTimeFormat("es-CL", { timeZone: "America/Santiago", day: "2-digit", month: "2-digit", year: "numeric" });
export const formatDateOnly = (iso: string) => dayFmt.format(new Date(iso));
