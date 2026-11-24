import "server-only";
import { CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";
import { deliver } from "./deliver";
import type { Email } from "./payload";
import { leadAckEmail, newLeadEmail } from "./templates";

// Sin API key o sin remitente el envío se omite: el sitio funciona igual (útil en local y en el CI).
function config() {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  if (!apiKey || !senderEmail) return null;
  return { apiKey, sender: { name: process.env.BREVO_SENDER_NAME || SITE_NAME, email: senderEmail } };
}

// Nunca lanza: un fallo del correo no debe afectar a quien envió el formulario. Devuelve si se envió.
export async function sendEmail(mail: Email): Promise<boolean> {
  const cfg = config();
  if (!cfg) return false;
  const r = await deliver(mail, cfg.apiKey, cfg.sender);
  if (!r.ok) console.error("Brevo no envió el correo", r.status, r.code ?? ""); // sin mensaje ni destinatarios en el log
  return r.ok;
}

// Avisa al equipo de una solicitud nueva. Requiere LEAD_NOTIFY_EMAIL.
export async function notifyNewLead(leadId: string, name: string) {
  const to = process.env.LEAD_NOTIFY_EMAIL;
  if (to) await sendEmail(newLeadEmail(to, leadId, name, SITE_URL));
}

// Acuse de recibo a quien envió el formulario. Apagado por defecto (LEAD_ACK_ENABLED=true lo activa): el correo de esa
// persona pasa por Brevo, así que antes hay que reflejarlo en el aviso de privacidad. Las respuestas llegan a CONTACT_EMAIL.
export async function acknowledgeLead(email: string, name: string) {
  if (process.env.LEAD_ACK_ENABLED !== "true") return;
  await sendEmail(leadAckEmail(email, name, SITE_URL, new Date(), CONTACT_EMAIL ?? undefined));
}
