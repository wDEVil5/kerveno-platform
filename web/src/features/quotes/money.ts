const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

// Vista previa; los totales oficiales los calcula la base de datos al guardar.
export function computeTotals(items: { quantity: number; unit_price: number }[], taxRate: number) {
  const subtotal = r2(items.reduce((s, i) => s + r2(i.quantity * i.unit_price), 0));
  const taxes = r2((subtotal * taxRate) / 100);
  return { subtotal, taxes, total: r2(subtotal + taxes) };
}

export function formatMoney(amount: number | string, currency: string) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "CLP" ? 0 : 2,
  }).format(Number(amount));
}
