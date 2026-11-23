// Funciones puras (sin acceso a red ni a variables de entorno) para poder probarlas.
export type Email = { to: string; subject: string; text: string };
export type Sender = { name: string; email: string };

// Cuerpo de la API transaccional de Brevo: POST /v3/smtp/email
export function buildBrevoPayload(mail: Email, sender: Sender) {
  return { sender, to: [{ email: mail.to }], subject: mail.subject, textContent: mail.text };
}

// El aviso lleva lo mínimo (solo el nombre) y un enlace al panel; el detalle de la solicitud no sale de la base de datos.
export function newLeadEmail(to: string, leadId: string, name: string, siteUrl: string): Email {
  const link = `${siteUrl.replace(/\/$/, "")}/admin/leads/${leadId}`;
  const who = name.replace(/\s+/g, " ").trim().slice(0, 80);
  return {
    to,
    subject: "Nueva solicitud de diagnóstico",
    text: `Recibiste una nueva solicitud de ${who}.\n\nRevísala en el panel:\n${link}\n`,
  };
}
