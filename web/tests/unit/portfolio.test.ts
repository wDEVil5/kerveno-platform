import assert from "node:assert/strict";
import { test } from "node:test";
import { validatePortfolio } from "../../src/features/portfolio/validation.ts";

const base = { name: "Nexo", summary: "Resumen", kind: "concept", status: "borrador" };

test("acepta un borrador mínimo", () => {
  const r = validatePortfolio(base, [], false);
  assert.ok(r.ok);
});

test("exige nombre y resumen", () => {
  const r = validatePortfolio({ ...base, name: " ", summary: "" }, [], false);
  assert.ok(!r.ok && r.errors.name && r.errors.summary);
});

test("publicar exige imagen", () => {
  const r = validatePortfolio({ ...base, status: "publicado" }, [], false);
  assert.ok(!r.ok && r.errors.image);
});

test("un caso de cliente solo se publica con autorización", () => {
  const raw = { ...base, kind: "client", status: "publicado" };
  const sin = validatePortfolio(raw, [], true);
  assert.ok(!sin.ok && sin.errors.authorized);
  assert.ok(validatePortfolio({ ...raw, authorized: "on" }, [], true).ok);
});

test("un concepto no guarda cliente y valida enlace, año y categorías", () => {
  const ok = validatePortfolio({ ...base, client_name: "X", year: "2026", website_url: "https://a.cl" }, ["web"], false);
  assert.ok(ok.ok && ok.data.client_name === null && ok.data.year === 2026);
  const bad = validatePortfolio({ ...base, year: "1900", website_url: "http://a.cl" }, ["otra"], false);
  assert.ok(!bad.ok && bad.errors.year && bad.errors.website_url && bad.errors.categories);
});
