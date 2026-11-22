const DAY = 86_400_000;

/** Días completos transcurridos entre dos instantes (negativo si `to` es anterior). */
export const daysBetween = (from: string | Date, to: Date) =>
  Math.floor((to.getTime() - new Date(from).getTime()) / DAY);

/** Días hasta una fecha sin hora (YYYY-MM-DD), contando el día de la fecha como hoy. */
export function daysUntil(ymd: string, now: Date) {
  const [y, m, d] = ymd.split("-").map(Number);
  const target = Date.UTC(y, m - 1, d);
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.round((target - today) / DAY);
}

export function ago(from: string | Date, now: Date) {
  const n = daysBetween(from, now);
  if (n <= 0) return "hoy";
  if (n === 1) return "ayer";
  return `hace ${n} días`;
}
