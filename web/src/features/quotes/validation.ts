import { CURRENCIES } from "./status.ts";

export type QuoteItemInput = { description: string; quantity: number; unit_price: number };
export type QuoteInput = {
  title: string;
  currency: string;
  tax_rate: number;
  valid_until: string | null;
  scope: string | null;
  exclusions: string | null;
  items: QuoteItemInput[];
};
type FormLike = { get(k: string): FormDataEntryValue | null; getAll(k: string): FormDataEntryValue[] };
type Result = { ok: true; data: QuoteInput } | { ok: false; message: string };

const str = (v: FormDataEntryValue | null | undefined) => (typeof v === "string" ? v.trim() : "");

export function parseQuoteForm(fd: FormLike): Result {
  const title = str(fd.get("title"));
  if (!title) return { ok: false, message: "Indica un título para la cotización." };
  if (title.length > 200) return { ok: false, message: "El título es demasiado largo." };

  const currency = str(fd.get("currency"));
  if (!(CURRENCIES as readonly string[]).includes(currency)) return { ok: false, message: "Moneda no válida." };

  const tax_rate = Number(str(fd.get("tax_rate")) || "0");
  if (!Number.isFinite(tax_rate) || tax_rate < 0 || tax_rate > 100) {
    return { ok: false, message: "El impuesto debe estar entre 0 y 100." };
  }

  const valid_until = str(fd.get("valid_until"));
  if (valid_until && !/^\d{4}-\d{2}-\d{2}$/.test(valid_until)) return { ok: false, message: "Fecha de vigencia no válida." };

  const scope = str(fd.get("scope"));
  const exclusions = str(fd.get("exclusions"));
  if (scope.length > 8000 || exclusions.length > 4000) return { ok: false, message: "Un texto supera el largo permitido." };

  const descs = fd.getAll("item_description").map(str);
  const qtys = fd.getAll("item_quantity").map(str);
  const prices = fd.getAll("item_unit_price").map(str);
  const items: QuoteItemInput[] = [];
  for (let i = 0; i < descs.length; i++) {
    if (!descs[i] && !qtys[i] && !prices[i]) continue; // fila vacía
    const quantity = Number(qtys[i]);
    const unit_price = Number(prices[i] || "0");
    if (!descs[i] || descs[i].length > 500) return { ok: false, message: `Partida ${i + 1}: revisa la descripción.` };
    if (!Number.isFinite(quantity) || quantity <= 0) return { ok: false, message: `Partida ${i + 1}: la cantidad debe ser mayor que 0.` };
    if (!Number.isFinite(unit_price) || unit_price < 0) return { ok: false, message: `Partida ${i + 1}: el precio no puede ser negativo.` };
    items.push({ description: descs[i], quantity, unit_price });
  }

  return {
    ok: true,
    data: { title, currency, tax_rate, valid_until: valid_until || null, scope: scope || null, exclusions: exclusions || null, items },
  };
}
