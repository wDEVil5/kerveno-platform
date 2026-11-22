import { ago, daysBetween, daysUntil } from "../../lib/time.ts";

export type Tone = "neutral" | "info" | "success" | "warning" | "danger";
export type AttentionItem = {
  kind: "Oportunidad" | "Cotización" | "Proyecto";
  id: string;
  href: string;
  title: string;
  context: string;
  reason: string;
  tone: Tone;
  priority: number; // menor = más urgente
  days: number; // desempate: más antiguo primero
};

const when = (d: number) => (d === 0 ? "hoy" : d === 1 ? "mañana" : `en ${d} días`);
const plural = (n: number) => `${n} ${n === 1 ? "día" : "días"}`;

export function leadItem(l: { id: string; name: string; organization_name: string | null; created_at: string }, now: Date): AttentionItem {
  const days = daysBetween(l.created_at, now);
  return {
    kind: "Oportunidad", id: l.id, href: `/admin/leads/${l.id}`, title: l.name,
    context: l.organization_name ?? "Sin empresa", reason: `Sin responder · ${ago(l.created_at, now)}`,
    tone: days >= 2 ? "warning" : "info", priority: days >= 2 ? 3 : 4, days,
  };
}

export function quoteItem(
  q: { id: string; title: string; valid_until: string | null; sent_at: string | null; client: string | null },
  now: Date,
): AttentionItem | null {
  const base = { kind: "Cotización" as const, id: q.id, href: `/admin/cotizaciones/${q.id}`, title: q.title, context: q.client ?? "—" };
  if (q.valid_until) {
    const d = daysUntil(q.valid_until, now);
    if (d < 0) return { ...base, reason: `Venció hace ${plural(-d)} · registra el resultado`, tone: "danger", priority: 1, days: -d };
    if (d <= 5) return { ...base, reason: `Vence ${when(d)}`, tone: "warning", priority: 3, days: 0 };
  }
  if (q.sent_at && daysBetween(q.sent_at, now) >= 7) {
    return { ...base, reason: `Sin respuesta · enviada ${ago(q.sent_at, now)}`, tone: "neutral", priority: 5, days: daysBetween(q.sent_at, now) };
  }
  return null;
}

const DONE = ["entregado", "cerrado", "cancelado"];
export function projectItem(
  p: { id: string; name: string; status: string; due_at: string | null; client: string | null },
  now: Date,
): AttentionItem | null {
  const base = { kind: "Proyecto" as const, id: p.id, href: `/admin/proyectos/${p.id}`, title: p.name, context: p.client ?? "—" };
  if (DONE.includes(p.status)) return null;
  if (p.due_at) {
    const d = daysUntil(p.due_at, now);
    if (d < 0) return { ...base, reason: `Entrega vencida hace ${plural(-d)}`, tone: "danger", priority: 1, days: -d };
    if (p.status === "bloqueado") return { ...base, reason: "Bloqueado", tone: "warning", priority: 2, days: 0 };
    if (d <= 7) return { ...base, reason: `Entrega ${when(d)}`, tone: "info", priority: 4, days: 0 };
  }
  if (p.status === "bloqueado") return { ...base, reason: "Bloqueado", tone: "warning", priority: 2, days: 0 };
  return null;
}

export const byUrgency = (a: AttentionItem, b: AttentionItem) => a.priority - b.priority || b.days - a.days;
