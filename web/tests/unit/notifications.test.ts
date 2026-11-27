import assert from "node:assert/strict";
import { test } from "node:test";
import { buildBrevoPayload } from "../../src/features/notifications/payload.ts";
import { escapeHtml, leadAckEmail, newLeadEmail } from "../../src/features/notifications/templates.ts";

test("arma el cuerpo que espera la API transaccional de Brevo", () => {
  const body = buildBrevoPayload({ to: "equipo@ejemplo.cl", subject: "Asunto", text: "Hola" }, { name: "Kerveno", email: "avisos@ejemplo.cl" });
  assert.deepEqual(body, {
    sender: { name: "Kerveno", email: "avisos@ejemplo.cl" },
    to: [{ email: "equipo@ejemplo.cl" }],
    subject: "Asunto",
    textContent: "Hola",
  });
});

test("la etiqueta del aviso se envía como tags de Brevo", () => {
  const body = buildBrevoPayload({ to: "a@b.cl", subject: "S", text: "T", tag: "lead-nuevo" }, { name: "K", email: "k@b.cl" });
  assert.deepEqual(body.tags, ["lead-nuevo"]);
});

test("el aviso lleva solo el nombre y el enlace al panel, sin el detalle de la solicitud", () => {
  const mail = newLeadEmail("equipo@ejemplo.cl", "abc-123", "  Camila   Rojas ", "https://kerveno.cl/");
  assert.equal(mail.to, "equipo@ejemplo.cl");
  assert.match(mail.text, /Nombre: Camila Rojas/);
  assert.match(mail.text, /https:\/\/kerveno\.cl\/admin\/leads\/abc-123/);
  assert.doesNotMatch(mail.text, /@/); // ni correo ni teléfono del contacto
});

test("el HTML escapa el nombre: no se puede inyectar marcado en el correo", () => {
  const mail = newLeadEmail("e@x.cl", "id-1", `<script>alert(1)</script> "Ana" & Cía`, "https://kerveno.cl");
  assert.ok(mail.html);
  assert.doesNotMatch(mail.html, /<script>/);
  assert.match(mail.html, /&lt;script&gt;/);
  assert.equal(escapeHtml(`a<b>&"'`), "a&lt;b&gt;&amp;&quot;&#39;");
});

test("la plantilla trae HTML y texto plano con el mismo enlace al panel y se envía como htmlContent", () => {
  const mail = newLeadEmail("e@x.cl", "id-9", "Camila Rojas", "https://kerveno.cl/", new Date("2026-11-24T20:00:00Z"));
  const href = "https://kerveno.cl/admin/leads/id-9";
  assert.ok(mail.html?.includes(`href="${href}"`));
  assert.ok(mail.text.includes(href));
  assert.match(mail.html!, /24 de noviembre de 2026/);
  assert.ok(mail.html!.includes("https://kerveno.cl/brand/logos/kerveno-logo-primary-2x.png"), "el logo sale del propio sitio");
  const body = buildBrevoPayload(mail, { name: "K", email: "k@x.cl" });
  assert.equal(body.htmlContent, mail.html);
  assert.equal(body.textContent, mail.text);
});

test("el acuse usa solo el nombre de pila, escapado, no promete plazos y enlaza el aviso de privacidad", () => {
  const mail = leadAckEmail("p@x.cl", `<b>Ana</b> María Pérez`, "https://kerveno.cl", new Date("2026-11-24T20:00:00Z"));
  assert.equal(mail.tag, "lead-acuse");
  assert.ok(mail.html && !mail.html.includes("<b>Ana"));
  assert.match(mail.text, /Hola, gracias/); // lo que no parece un nombre no entra al correo
  assert.doesNotMatch(mail.text, /Ana|María|Pérez/);
  assert.ok(mail.html.includes("https://kerveno.cl/privacidad"));
  assert.doesNotMatch(mail.text + mail.html, /\b\d+\s*(horas|h|días)\b/i);
});

test("el acuse saluda por el nombre de pila y descarta enlaces", () => {
  const text = (name: string) => leadAckEmail("p@x.cl", name, "https://kerveno.cl").text;
  assert.match(text("  José-María O’Higgins "), /Hola José-María, gracias/);
  for (const name of ["http://malo.example", "malo.example gana", "gana@malo.example", "x".repeat(41)]) {
    assert.match(text(name), /Hola, gracias/);
    assert.ok(!text(name).includes(name.split(" ")[0]));
  }
});

test("el acuse puede llevar responder-a y se envía como replyTo de Brevo", () => {
  const mail = leadAckEmail("p@x.cl", "Ana", "https://kerveno.cl", new Date(), "contacto@kerveno.cl");
  const body = buildBrevoPayload(mail, { name: "K", email: "k@x.cl" });
  assert.deepEqual(body.replyTo, { email: "contacto@kerveno.cl" });
  assert.equal(buildBrevoPayload(leadAckEmail("p@x.cl", "Ana", "https://kerveno.cl"), { name: "K", email: "k@x.cl" }).replyTo, undefined);
});
