// Genera las plantillas con datos de ejemplo y las abre en el navegador para revisarlas (no envía nada).
// Uso (desde web/): npm run email:preview [-- --no-open]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { leadAckEmail, newLeadEmail } from "../src/features/notifications/templates.ts";

const dir = join(tmpdir(), "kerveno-email-preview");
mkdirSync(dir, { recursive: true });
const sample = new Date("2026-11-24T20:00:00Z");
const mails = {
  "nueva-solicitud": newLeadEmail("equipo@ejemplo.cl", "00000000-0000-0000-0000-000000000000", "Camila Rojas", "https://kerveno.cl", sample),
  "acuse-de-recibo": leadAckEmail("camila@ejemplo.cl", "Camila Rojas", "https://kerveno.cl", sample),
};

for (const [name, mail] of Object.entries(mails)) {
  const file = join(dir, `${name}.html`);
  // En la vista previa el logo se incrusta desde el disco: en el correo real se carga desde el sitio publicado.
  const logo = readFileSync(new URL("../public/brand/logos/kerveno-logo-primary-2x.png", import.meta.url)).toString("base64");
  writeFileSync(file, mail.html.replace(/src="[^"]*kerveno-logo-primary-2x\.png"/, `src="data:image/png;base64,${logo}"`));
  writeFileSync(join(dir, `${name}.txt`), `Asunto: ${mail.subject}\n\n${mail.text}`);
  console.log(`✔ ${file}`);
  if (process.platform === "darwin" && !process.argv.includes("--no-open")) execFile("open", [file]);
}
