export const SITE_NAME = "Kerveno";
// `||` y no `??`: una variable definida pero vacía (p. ej. copiada de .env.example) también cae al valor por defecto.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
// Opcional: si no está definido, el aviso de privacidad remite al formulario de contacto.
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || null;
