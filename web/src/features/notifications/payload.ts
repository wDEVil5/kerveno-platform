// Funciones puras (sin acceso a red ni a variables de entorno) para poder probarlas.
export type Email = { to: string; subject: string; text: string; html?: string; tag?: string; replyTo?: string };
export type Sender = { name: string; email: string };

// Cuerpo de la API transaccional de Brevo: POST /v3/smtp/email
export function buildBrevoPayload(mail: Email, sender: Sender) {
  // `tags` permite filtrar las estadísticas de Brevo por tipo de aviso.
  return { sender, to: [{ email: mail.to }], subject: mail.subject, textContent: mail.text, ...(mail.html && { htmlContent: mail.html }), ...(mail.tag && { tags: [mail.tag] }), ...(mail.replyTo && { replyTo: { email: mail.replyTo } }) };
}
