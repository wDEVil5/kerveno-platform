// Prueba la configuración de Brevo enviando un correo de verificación.
// Uso (desde web/): npm run email:test                       → envía a LEAD_NOTIFY_EMAIL
//                   npm run email:test -- otro@correo.cl
//                   npm run email:test -- --plantilla         → envía el aviso de solicitud nueva con datos de ejemplo
//                   npm run email:test -- --acuse             → envía el acuse de recibo que verá quien llena el formulario
import { deliver } from "../src/features/notifications/deliver.ts";
import { leadAckEmail, newLeadEmail } from "../src/features/notifications/templates.ts";

const { BREVO_API_KEY: key, BREVO_SENDER_EMAIL: from, BREVO_SENDER_NAME: name, LEAD_NOTIFY_EMAIL } = process.env;
const to = process.argv.find((a) => a.includes("@")) || LEAD_NOTIFY_EMAIL;
const missing = [["BREVO_API_KEY", key], ["BREVO_SENDER_EMAIL", from], ["destinatario (LEAD_NOTIFY_EMAIL o argumento)", to]].filter(([, v]) => !v).map(([k]) => k);
if (missing.length) { console.error(`Faltan: ${missing.join(", ")}. Defínelas en web/.env.local.`); process.exit(1); }

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const mail = process.argv.includes("--acuse")
  ? { ...leadAckEmail(to, "Camila Rojas", site), tag: "prueba" }
  : process.argv.includes("--plantilla")
  ? { ...newLeadEmail(to, "00000000-0000-0000-0000-000000000000", "Camila Rojas", site), tag: "prueba" }
  : { to, subject: "Prueba de envío · Kerveno", text: "Si recibes este correo, Brevo está configurado correctamente.\n", tag: "prueba" };
const r = await deliver(mail, key, { name: name || "Kerveno", email: from });
if (r.ok) console.log(`✔ Enviado a ${to} (HTTP ${r.status}). Revisa la bandeja y la carpeta de spam.`);
else { console.error(`✘ Brevo respondió ${r.status}${r.code ? ` · ${r.code}` : ""}${r.message ? `: ${r.message}` : ""}`); process.exit(1); }
