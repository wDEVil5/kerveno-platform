import "server-only";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { deliver } from "./deliver";
import type { Email } from "./payload";
import { newLeadEmail } from "./templates";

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
