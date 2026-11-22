import type { Tone } from "../../components/admin/ui";
import { daysUntil } from "../../lib/time.ts";

// Texto y tono de la vigencia de una cotización enviada; para el resto de estados solo se muestra la fecha.
export function validity(status: string, validUntil: string | null, now: Date): { text: string; tone: Tone } | null {
  if (!validUntil || status !== "enviada") return null;
  const d = daysUntil(validUntil, now);
  if (d < 0) return { text: `Vencida hace ${-d} ${-d === 1 ? "día" : "días"}`, tone: "danger" };
  if (d === 0) return { text: "Vence hoy", tone: "warning" };
  if (d <= 5) return { text: d === 1 ? "Vence mañana" : `Vence en ${d} días`, tone: "warning" };
  return { text: `Vence en ${d} días`, tone: "neutral" };
}
