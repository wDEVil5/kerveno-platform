import assert from "node:assert/strict";
import { test } from "node:test";
import { buildBrevoPayload, newLeadEmail } from "../../src/features/notifications/payload.ts";

test("arma el cuerpo que espera la API transaccional de Brevo", () => {
  const body = buildBrevoPayload({ to: "equipo@ejemplo.cl", subject: "Asunto", text: "Hola" }, { name: "Kerveno", email: "avisos@ejemplo.cl" });
  assert.deepEqual(body, {
    sender: { name: "Kerveno", email: "avisos@ejemplo.cl" },
    to: [{ email: "equipo@ejemplo.cl" }],
    subject: "Asunto",
    textContent: "Hola",
  });
});

test("el aviso lleva solo el nombre y el enlace al panel, sin el detalle de la solicitud", () => {
  const mail = newLeadEmail("equipo@ejemplo.cl", "abc-123", "  Camila   Rojas ", "https://kerveno.cl/");
  assert.equal(mail.to, "equipo@ejemplo.cl");
  assert.match(mail.text, /Camila Rojas/);
  assert.match(mail.text, /https:\/\/kerveno\.cl\/admin\/leads\/abc-123/);
  assert.doesNotMatch(mail.text, /@/); // ni correo ni teléfono del contacto
});
