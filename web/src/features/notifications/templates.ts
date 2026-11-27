// HTML con tablas, estilos en línea y fuentes del sistema, más una versión de texto plano.
// El único recurso remoto es el logo PNG del sitio. La vista previa lo incrusta desde el disco.
import type { Email } from "./payload.ts";

// Colores de marca y tonos de papel explícitos: el correo no depende de las variables CSS del sitio.
const C = {
  graphite: "#111318", // --kv-graphite
  gray: "#606775", // --kv-gray
  line: "#E6E3EF",
  canvas: "#F3F2F5",
  paper: "#FCFBFF",
  iris: "#5D4BE0", // --kv-iris
  white: "#FFFFFF",
};
const FONT = "'Helvetica Neue',Helvetica,Arial,sans-serif";

// Todo dato que viene de una persona se escapa antes de entrar al HTML.
export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

type Layout = {
  preheader: string;
  siteUrl: string;
  title: string;
  paragraph: string;
  details?: readonly (readonly [label: string, value: string])[];
  cta: { label: string; href: string };
  links?: readonly (readonly [label: string, href: string])[];
  footerNote: string;
};

// Una sola superficie clara. El contenido sigue siendo legible si el cliente bloquea el logo o el CSS del head.
function layout({ preheader, siteUrl, title, paragraph, details = [], cta, links = [], footerNote }: Layout) {
  const base = siteUrl.replace(/\/$/, "");
  const rows = details
    .map(([label, value], i) => `<tr>
        <td width="27%" valign="top" style="padding:${i ? "10px" : "0"} 12px 0 0;font-family:${FONT};font-size:14px;line-height:24px;color:${C.gray};">${escapeHtml(label)}</td>
        <td valign="top" align="right" style="padding:${i ? "10px" : "0"} 0 0;font-family:${FONT};font-size:${i ? 14 : 17}px;line-height:24px;font-weight:${i ? 400 : 500};color:${i ? C.gray : C.graphite};word-wrap:break-word;overflow-wrap:anywhere;">${escapeHtml(value)}</td>
      </tr>`)
    .join("");
  const detailsBlock = rows
    ? `<tr><td class="email-gutter" style="padding:0 48px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${C.line};border-bottom:1px solid ${C.line};">
          <tr><td style="padding:22px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed;">${rows}</table>
          </td></tr>
        </table>
      </td></tr>`
    : "";
  const extra = links
    .map(([label, href]) => `<a href="${escapeHtml(href)}" style="color:${C.gray};text-decoration:underline;text-underline-offset:3px;">${escapeHtml(label)}</a>`)
    .join("<br>");
  return `<!doctype html>
<html lang="es" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(title.replace(/\n/g, " "))}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
<style>
  body, table, td, a { -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
  table, td { mso-table-lspace:0pt; mso-table-rspace:0pt; }
  @media only screen and (max-width:480px) {
    .email-outer { padding:0 !important; }
    .email-gutter { padding-left:24px !important; padding-right:24px !important; }
    .email-brand { padding-top:40px !important; padding-bottom:36px !important; }
    .email-title { font-size:32px !important; line-height:37px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background-color:${C.canvas};color:${C.graphite};font-family:${FONT};">
<div aria-hidden="true" style="display:none!important;visibility:hidden;mso-hide:all;font-size:1px;line-height:1px;max-height:0;max-width:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.canvas}" style="background-color:${C.canvas};">
<tr><td class="email-outer" align="center" style="padding:32px 16px;">
  <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.paper}" style="max-width:600px;background-color:${C.paper};">
    <tr><td class="email-brand email-gutter" align="center" style="padding:52px 48px 44px;">
      <a href="${escapeHtml(base)}" style="text-decoration:none;color:${C.graphite};">
        <img src="${escapeHtml(base)}/brand/logos/kerveno-logo-primary-2x.png" alt="Kerveno" width="196" height="54" style="display:block;border:0;width:196px;height:54px;max-width:100%;font-family:${FONT};font-size:30px;font-weight:700;line-height:54px;color:${C.graphite};">
      </a>
    </td></tr>
    <tr><td class="email-gutter" align="center" style="padding:0 48px 22px;">
      <h1 class="email-title" style="margin:0;font-family:${FONT};font-size:38px;line-height:43px;font-weight:500;letter-spacing:-1.2px;color:${C.graphite};">${escapeHtml(title).replace(/\n/g, "<br>")}</h1>
    </td></tr>
    <tr><td class="email-gutter" align="center" style="padding:0 48px 34px;">
      <p style="margin:0;font-family:${FONT};font-size:16px;line-height:26px;font-weight:400;color:${C.gray};">${escapeHtml(paragraph)}</p>
    </td></tr>
    ${detailsBlock}
    <tr><td class="email-gutter" align="center" style="padding:32px 48px 0;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>
        <td align="center" bgcolor="${C.iris}" style="background-color:${C.iris};border-radius:6px;mso-padding-alt:16px 32px;">
          <a href="${escapeHtml(cta.href)}" style="display:inline-block;padding:16px 32px;font-family:${FONT};font-size:16px;line-height:20px;font-weight:500;color:${C.white};text-decoration:none;border-radius:6px;mso-padding-alt:0;">${escapeHtml(cta.label)}</a>
        </td>
      </tr></table>
    </td></tr>
    ${extra ? `<tr><td class="email-gutter" align="center" style="padding:18px 48px 0;font-family:${FONT};font-size:13px;line-height:22px;">${extra}</td></tr>` : ""}
    <tr><td class="email-gutter" align="center" style="padding:48px 48px 42px;font-family:${FONT};">
      <p style="margin:0 0 8px;font-size:13px;line-height:20px;color:${C.graphite};">Kerveno &middot; Digital Engineering &amp; Software</p>
      <p style="margin:0 0 14px;font-size:12px;line-height:19px;color:${C.gray};">${escapeHtml(footerNote)}</p>
      <a href="${escapeHtml(base)}" style="font-size:12px;line-height:20px;color:${C.gray};text-decoration:underline;text-underline-offset:3px;">${escapeHtml(base.replace(/^https?:\/\//, ""))}</a>
    </td></tr>
  </table>
  <!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`;
}

const when = (d: Date) =>
  new Intl.DateTimeFormat("es-CL", { dateStyle: "long", timeStyle: "short", hourCycle: "h23", timeZone: "America/Santiago" }).format(d);

// Aviso al equipo por una solicitud nueva. Lleva lo mínimo (solo el nombre y un enlace al panel):
// el detalle de la solicitud, con el correo y el teléfono del contacto, no sale de la base de datos.
export function newLeadEmail(to: string, leadId: string, name: string, siteUrl: string, receivedAt = new Date()): Email {
  const base = siteUrl.replace(/\/$/, "");
  const href = `${base}/admin/leads/${leadId}`;
  const list = `${base}/admin/leads`;
  const who = name.replace(/\s+/g, " ").trim().slice(0, 80);
  const title = "Nueva solicitud de diagnóstico";
  const paragraph = "Recibimos una solicitud desde el sitio. Encontrarás los detalles del proyecto y los datos de contacto en el panel.";
  const details = [
    ["Nombre", who],
    ["Recibida", when(receivedAt)],
  ] as const;
  const footerNote = "Aviso automático para el equipo de Kerveno. Recibes este correo al llegar una nueva solicitud desde el sitio.";
  return {
    to,
    subject: title,
    tag: "lead-nuevo",
    html: layout({
      preheader: `${who} envió una solicitud desde el sitio.`,
      siteUrl: base, title: "Nueva solicitud\nde diagnóstico.", paragraph, details,
      cta: { label: "Revisar solicitud", href }, links: [["Ver todas las solicitudes", list]], footerNote,
    }),
    text: [
      "KERVENO · NUEVA SOLICITUD", "", title, "", paragraph, "",
      ...details.map(([k, v]) => `${k}: ${v}`), "",
      "Revisar solicitud:", href, "",
      "Ver todas las solicitudes:", list, "",
      "Kerveno · Digital Engineering & Software · Chile", base, "", footerNote, "",
    ].join("\n"),
  };
}

// Acuse de recibo para quien envía el formulario. Solo usa lo que esa persona escribió (su nombre de pila) y no promete plazos.
export function leadAckEmail(to: string, name: string, siteUrl: string, receivedAt = new Date(), replyTo?: string): Email {
  const base = siteUrl.replace(/\/$/, "");
  // El formulario es público y este correo sale a la dirección que escriban: solo se saluda con algo que parezca un nombre,
  // para que nadie use el acuse para hacer llegar enlaces o texto propio a terceros.
  const word = name.trim().split(/\s+/)[0];
  const first = /^\p{L}[\p{L}\p{M}'’-]{0,39}$/u.test(word) ? word : "";
  const title = "Recibimos tu solicitud";
  const paragraph = `${first ? `Hola ${first}` : "Hola"}, gracias por escribirnos. Revisaremos tu solicitud y te responderemos a este correo para acordar el siguiente paso.`;
  const details = [
    ["Siguiente paso", "Te escribimos a este correo"],
    ["Recibida", when(receivedAt)],
  ] as const;
  const footerNote = "Recibes este correo porque alguien envió una solicitud en nuestro sitio con esta dirección. Si no fuiste tú, puedes ignorarlo: no se hará nada más.";
  const servicios = `${base}/servicios`;
  const privacidad = `${base}/privacidad`;
  return {
    to,
    subject: title,
    tag: "lead-acuse",
    ...(replyTo && { replyTo }),
    html: layout({
      preheader: "Tu solicitud llegó a Kerveno. Te escribiremos a este correo.",
      siteUrl: base, title: "Recibimos\ntu solicitud.", paragraph, details,
      cta: { label: "Conocer nuestros servicios", href: servicios }, links: [["Aviso de privacidad", privacidad]], footerNote,
    }),
    text: [
      "KERVENO · SOLICITUD RECIBIDA", "", title, "", paragraph, "",
      ...details.map(([k, v]) => `${k}: ${v}`), "",
      "Conocer nuestros servicios:", servicios, "",
      "Aviso de privacidad:", privacidad, "",
      "Kerveno · Digital Engineering & Software · Chile", base, "", footerNote, "",
    ].join("\n"),
  };
}
