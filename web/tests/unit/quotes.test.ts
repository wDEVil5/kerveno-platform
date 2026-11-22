import { test } from "node:test";
import assert from "node:assert/strict";
import { computeTotals } from "../../src/features/quotes/money.ts";
import { parseQuoteForm } from "../../src/features/quotes/validation.ts";

function form(fields: Record<string, string>, items: [string, string, string][] = []) {
  const m = new Map(Object.entries(fields));
  return {
    get: (k: string) => m.get(k) ?? null,
    getAll: (k: string) =>
      items.map(([d, q, p]) => ({ item_description: d, item_quantity: q, item_unit_price: p })[k as "item_description"]),
  };
}
const base = { title: "Sitio web", currency: "CLP", tax_rate: "19" };

test("totales con IVA", () => {
  assert.deepEqual(computeTotals([{ quantity: 1, unit_price: 100000 }, { quantity: 2, unit_price: 50000 }], 19),
    { subtotal: 200000, taxes: 38000, total: 238000 });
  assert.deepEqual(computeTotals([], 19), { subtotal: 0, taxes: 0, total: 0 });
});

test("acepta partidas válidas e ignora filas vacías", () => {
  const r = parseQuoteForm(form(base, [["Diseño", "1", "100000"], ["", "", ""]]));
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.data.items.length, 1);
    assert.equal(r.data.valid_until, null);
  }
});

test("rechaza título vacío, moneda inválida y partidas incompletas o negativas", () => {
  assert.ok(!parseQuoteForm(form({ ...base, title: " " })).ok);
  assert.ok(!parseQuoteForm(form({ ...base, currency: "EUR" })).ok);
  assert.ok(!parseQuoteForm(form(base, [["", "1", "100"]])).ok);
  assert.ok(!parseQuoteForm(form(base, [["Algo", "0", "100"]])).ok);
  assert.ok(!parseQuoteForm(form(base, [["Algo", "1", "-5"]])).ok);
  assert.ok(!parseQuoteForm(form({ ...base, tax_rate: "150" })).ok);
});
