"use client";

import { startTransition, useActionState, useState } from "react";
import { createQuote, saveQuote, type QuoteActionState } from "./actions";
import { computeTotals, formatMoney } from "./money";
import { CURRENCIES } from "./status";

type Row = { key: number; description: string; quantity: string; unit_price: string };
export type QuoteDefaults = {
  title: string; currency: string; tax_rate: number; valid_until: string; scope: string; exclusions: string;
  items: { description: string; quantity: number; unit_price: number }[];
};

const field =
  "w-full rounded-kv-sm border border-border bg-surface px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-accent";
const btn =
  "rounded-kv-sm bg-action px-5 py-2.5 font-medium text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60";

export function QuoteForm(props: {
  mode: "create" | "edit";
  defaults: QuoteDefaults;
  quoteId?: string;
  clients?: { id: string; name: string }[];
  clientId?: string;
  leadId?: string;
}) {
  const { mode, defaults, quoteId, clients = [], clientId = "", leadId = "" } = props;
  const [state, formAction, pending] = useActionState<QuoteActionState, FormData>(
    mode === "edit" ? saveQuote.bind(null, quoteId!) : createQuote, {},
  );
  const [currency, setCurrency] = useState(defaults.currency);
  const [taxRate, setTaxRate] = useState(String(defaults.tax_rate));
  const [rows, setRows] = useState<Row[]>(() =>
    (defaults.items.length ? defaults.items : [{ description: "", quantity: 1, unit_price: 0 }]).map((i, n) => ({
      key: n, description: i.description, quantity: String(i.quantity), unit_price: String(i.unit_price),
    })),
  );
  const [nextKey, setNextKey] = useState(rows.length);

  const update = (key: number, patch: Partial<Row>) =>
    setRows((r) => r.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  const totals = computeTotals(
    rows.map((r) => ({ quantity: Number(r.quantity) || 0, unit_price: Number(r.unit_price) || 0 })),
    Number(taxRate) || 0,
  );

  // Se envía a mano (sin `action=`) para que React no reinicie el formulario si hay un error.
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => formAction(fd));
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      {state.message && (
        <p role={state.ok ? "status" : "alert"}
          className={`rounded-kv-sm border p-3 text-sm ${state.ok ? "border-border text-muted" : "border-red-600"}`}>
          {state.message}
        </p>
      )}

      {mode === "create" && (
        <>
          <input type="hidden" name="lead_id" value={leadId} />
          <div className="flex flex-col gap-1">
            <label htmlFor="client_id" className="text-sm font-medium">Cliente</label>
            <select id="client_id" name="client_id" required defaultValue={clientId} className={field}>
              <option value="" disabled>Selecciona un cliente…</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </>
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor="title" className="text-sm font-medium">Título</label>
        <input id="title" name="title" required defaultValue={defaults.title} className={field} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="currency" className="text-sm font-medium">Moneda</label>
          <select id="currency" name="currency" value={currency} onChange={(e) => setCurrency(e.target.value)} className={field}>
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="tax_rate" className="text-sm font-medium">Impuesto (%)</label>
          <input id="tax_rate" name="tax_rate" type="number" min="0" max="100" step="0.01"
            value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className={field} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="valid_until" className="text-sm font-medium">Vigente hasta</label>
          <input id="valid_until" name="valid_until" type="date" defaultValue={defaults.valid_until} className={field} />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="scope" className="text-sm font-medium">Alcance</label>
        <textarea id="scope" name="scope" rows={5} defaultValue={defaults.scope} className={field} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="exclusions" className="text-sm font-medium">
          Exclusiones <span className="font-normal text-muted">(opcional)</span>
        </label>
        <textarea id="exclusions" name="exclusions" rows={3} defaultValue={defaults.exclusions} className={field} />
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-medium">Partidas</legend>
        {rows.map((r, i) => (
          <div key={r.key} className="grid items-end gap-2 sm:grid-cols-[1fr_6rem_9rem_auto]">
            <div className="flex flex-col gap-1">
              <label htmlFor={`d${r.key}`} className="text-xs text-muted">Descripción {i + 1}</label>
              <input id={`d${r.key}`} name="item_description" value={r.description}
                onChange={(e) => update(r.key, { description: e.target.value })} className={field} />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor={`q${r.key}`} className="text-xs text-muted">Cantidad</label>
              <input id={`q${r.key}`} name="item_quantity" type="number" min="0.01" step="0.01" value={r.quantity}
                onChange={(e) => update(r.key, { quantity: e.target.value })} className={field} />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor={`p${r.key}`} className="text-xs text-muted">Precio unitario</label>
              <input id={`p${r.key}`} name="item_unit_price" type="number" min="0" step="any" value={r.unit_price}
                onChange={(e) => update(r.key, { unit_price: e.target.value })} className={field} />
            </div>
            <button type="button" disabled={rows.length === 1} aria-label={`Quitar partida ${i + 1}`}
              onClick={() => setRows((x) => x.filter((y) => y.key !== r.key))}
              className="rounded-kv-sm border border-border px-3 py-2 text-sm disabled:opacity-40">
              Quitar
            </button>
          </div>
        ))}
        <button type="button" className="self-start text-sm underline"
          onClick={() => { setRows((r) => [...r, { key: nextKey, description: "", quantity: "1", unit_price: "0" }]); setNextKey((k) => k + 1); }}>
          + Agregar partida
        </button>
      </fieldset>

      <dl className="ml-auto grid w-full max-w-xs grid-cols-2 gap-y-1 text-sm" aria-live="polite">
        <dt className="text-muted">Subtotal</dt><dd className="text-right">{formatMoney(totals.subtotal, currency)}</dd>
        <dt className="text-muted">Impuestos</dt><dd className="text-right">{formatMoney(totals.taxes, currency)}</dd>
        <dt className="font-medium">Total</dt><dd className="text-right font-medium">{formatMoney(totals.total, currency)}</dd>
      </dl>

      <button type="submit" disabled={pending} className={`${btn} self-start`}>
        {pending ? "Guardando…" : mode === "edit" ? "Guardar borrador" : "Crear borrador"}
      </button>
    </form>
  );
}
