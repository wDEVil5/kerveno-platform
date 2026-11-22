import { test } from "node:test";
import assert from "node:assert/strict";
import { nextStatuses } from "../../src/features/projects/status.ts";

test("avanza una etapa, retrocede a cualquiera y puede bloquear o cancelar", () => {
  const n = nextStatuses("en_desarrollo");
  assert.ok(n.includes("en_revision") && n.includes("en_descubrimiento") && n.includes("bloqueado") && n.includes("cancelado"));
  assert.ok(!n.includes("entregado") && !n.includes("cerrado"));
});

test("entregado solo desde en_revision; cerrado solo desde entregado", () => {
  assert.ok(nextStatuses("en_revision").includes("entregado"));
  assert.deepEqual(nextStatuses("entregado"), ["en_revision", "cerrado", "cancelado"]);
  assert.ok(!nextStatuses("en_desarrollo").includes("cerrado"));
});

test("bloqueado vuelve a una etapa activa; cerrado y cancelado son terminales", () => {
  assert.ok(nextStatuses("bloqueado").includes("en_diseno"));
  assert.deepEqual(nextStatuses("cerrado"), []);
  assert.deepEqual(nextStatuses("cancelado"), []);
});

test("la primera opción es el paso natural hacia adelante", () => {
  assert.equal(nextStatuses("en_desarrollo")[0], "en_revision");
  assert.equal(nextStatuses("pendiente_inicio")[0], "en_descubrimiento");
  assert.equal(nextStatuses("en_revision")[0], "entregado");
});

import { PROJECT_NEXT, stepIndex } from "../../src/features/projects/status.ts";

test("el indicador de avance: bloqueado no avanza y cerrado completa todo", () => {
  assert.equal(stepIndex("pendiente_inicio"), 0);
  assert.equal(stepIndex("en_revision"), 4);
  assert.equal(stepIndex("bloqueado"), -1);
  assert.equal(stepIndex("cancelado"), -1);
  assert.equal(stepIndex("cerrado"), 6);
});

test("cada paso rápido es una transición permitida", () => {
  for (const [from, to] of Object.entries(PROJECT_NEXT)) {
    assert.ok(nextStatuses(from as never).includes(to as never), `${from} → ${to}`);
  }
});
