// Envío a Brevo sin dependencias de Next, para usarlo también desde el script de prueba (npm run email:test).
import { buildBrevoPayload, type Email, type Sender } from "./payload.ts";

const ENDPOINT = "https://api.brevo.com/v3/smtp/email";

export type Delivery = { ok: boolean; status: number; code?: string; message?: string };

// Nunca lanza. En fallos de red devuelve status 0.
export async function deliver(mail: Email, apiKey: string, sender: Sender): Promise<Delivery> {
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(buildBrevoPayload(mail, sender)),
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) return { ok: true, status: res.status };
    const body = (await res.json().catch(() => ({}))) as { code?: string; message?: string };
    return { ok: false, status: res.status, code: body.code, message: body.message };
  } catch (e) {
    return { ok: false, status: 0, code: e instanceof Error ? e.name : "error" };
  }
}
