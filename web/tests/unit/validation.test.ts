import { test } from "node:test";
import assert from "node:assert/strict";
import { validateLead } from "../../src/features/leads/validation.ts";

const ok = { name: " Ana ", email: "ANA@Test.cl", need: "Una web", consent_contact: "on" };

test("normaliza y acepta datos mínimos válidos", () => {
  const r = validateLead(ok);
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.data.name, "Ana");
    assert.equal(r.data.email, "ana@test.cl");
    assert.equal(r.data.phone, null);
    assert.equal(r.data.marketing, false);
  }
});

test("exige consentimiento de contacto; marketing es independiente", () => {
  const r = validateLead({ ...ok, consent_contact: "", consent_marketing: "on" });
  assert.ok(!r.ok && r.errors.consent_contact);
  const r2 = validateLead({ ...ok, consent_marketing: "on" });
  assert.ok(r2.ok && r2.data.marketing);
});

test("rechaza campos obligatorios vacíos, email, teléfono y plazo inválidos", () => {
  const r = validateLead({ name: "", email: "x", need: "", phone: "abc", timeline: "ayer", consent_contact: "on" });
  assert.ok(!r.ok);
  if (!r.ok) for (const k of ["name", "email", "need", "phone", "timeline"]) assert.ok(r.errors[k], k);
});
