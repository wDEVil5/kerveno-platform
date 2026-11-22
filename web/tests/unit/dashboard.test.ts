import { test } from "node:test";
import assert from "node:assert/strict";
import { byUrgency, leadItem, projectItem, quoteItem } from "../../src/features/dashboard/rules.ts";
import { daysUntil } from "../../src/lib/time.ts";

const now = new Date("2026-11-22T15:00:00Z");
const ago = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();
const ymd = (days: number) => new Date(now.getTime() + days * 86_400_000).toISOString().slice(0, 10);

test("daysUntil cuenta el día de la fecha como hoy", () => {
  assert.equal(daysUntil(ymd(0), now), 0);
  assert.equal(daysUntil(ymd(3), now), 3);
  assert.equal(daysUntil(ymd(-2), now), -2);
});

test("lead nuevo: urgente a partir de 2 días", () => {
  assert.equal(leadItem({ id: "1", name: "A", organization_name: null, created_at: ago(0) }, now).tone, "info");
  const old = leadItem({ id: "2", name: "B", organization_name: "X", created_at: ago(3) }, now);
  assert.equal(old.tone, "warning");
  assert.match(old.reason, /hace 3 días/);
});

test("cotización: vencida, por vencer, sin respuesta y sin alerta", () => {
  const q = (valid: number | null, sent: number) => ({ id: "q", title: "T", client: "C", valid_until: valid === null ? null : ymd(valid), sent_at: ago(sent) });
  assert.equal(quoteItem(q(-2, 10), now)?.tone, "danger");
  assert.match(quoteItem(q(-2, 10), now)!.reason, /Venció hace 2 días/);
  assert.match(quoteItem(q(0, 1), now)!.reason, /Vence hoy/);
  assert.match(quoteItem(q(2, 1), now)!.reason, /Vence en 2 días/);
  assert.match(quoteItem(q(30, 8), now)!.reason, /Sin respuesta/);
  assert.equal(quoteItem(q(30, 2), now), null);
});

test("proyecto: entrega vencida, bloqueado, próxima y terminados sin alerta", () => {
  const p = (status: string, due: number | null) => ({ id: "p", name: "P", client: "C", status, due_at: due === null ? null : ymd(due) });
  assert.equal(projectItem(p("en_desarrollo", -3), now)?.tone, "danger");
  assert.equal(projectItem(p("bloqueado", null), now)?.reason, "Bloqueado");
  assert.match(projectItem(p("en_desarrollo", 4), now)!.reason, /Entrega en 4 días/);
  assert.equal(projectItem(p("en_desarrollo", 30), now), null);
  assert.equal(projectItem(p("cerrado", -9), now), null);
});

test("orden: lo vencido primero y, a igual urgencia, lo más antiguo", () => {
  const items = [
    leadItem({ id: "n", name: "Nueva", organization_name: null, created_at: ago(0) }, now),
    quoteItem({ id: "v", title: "Vencida", client: null, valid_until: ymd(-1), sent_at: ago(9) }, now)!,
    leadItem({ id: "o", name: "Vieja", organization_name: null, created_at: ago(5) }, now),
  ].sort(byUrgency);
  assert.deepEqual(items.map((i) => i.id), ["v", "o", "n"]);
});
