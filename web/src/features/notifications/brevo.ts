import "server-only";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { buildBrevoPayload, newLeadEmail, type Email } from "./payload";

const ENDPOINT = "https://api.brevo.com/v3/smtp/email";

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
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "api-key": cfg.apiKey, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(buildBrevoPayload(mail, cfg.sender)),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("Brevo rechazó el envío", res.status); // sin cuerpo ni destinatarios en el log
    return res.ok;
  } catch (e) {
    console.error("Brevo no respondió", e instanceof Error ? e.name : "error");
    return false;
  }
}

// Avisa al equipo de una solicitud nueva. Requiere LEAD_NOTIFY_EMAIL.
export async function notifyNewLead(leadId: string, name: string) {
  const to = process.env.LEAD_NOTIFY_EMAIL;
  if (to) await sendEmail(newLeadEmail(to, leadId, name, SITE_URL));
}
