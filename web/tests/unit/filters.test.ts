import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFilters } from "../../src/features/leads/filters.ts";

test("valores por defecto y estado inválido se ignora", () => {
  assert.deepEqual(parseFilters({}), { status: null, q: "", page: 1 });
  assert.equal(parseFilters({ status: "inventado" }).status, null);
  assert.equal(parseFilters({ status: "nuevo" }).status, "nuevo");
});

test("la búsqueda no deja pasar caracteres de filtro PostgREST", () => {
  assert.equal(parseFilters({ q: "a,b)(c*%d" }).q, "a b  c  d");
});

test("página acotada y numérica", () => {
  assert.equal(parseFilters({ page: "abc" }).page, 1);
  assert.equal(parseFilters({ page: "-4" }).page, 1);
  assert.equal(parseFilters({ page: "99999" }).page, 1000);
});
