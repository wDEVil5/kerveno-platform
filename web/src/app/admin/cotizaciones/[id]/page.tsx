import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/features/auth/session";
import { createProjectFromQuote } from "@/features/projects/actions";
import { getProjectIdForQuote } from "@/features/projects/queries";
import { formatDate, formatDay } from "@/features/leads/format";
import { formatMoney } from "@/features/quotes/money";
import { QuoteActions } from "@/features/quotes/quote-actions";
import { QuoteForm } from "@/features/quotes/quote-form";
import { getQuote } from "@/features/quotes/queries";
import { QUOTE_STATUS_LABEL, type QuoteStatus } from "@/features/quotes/status";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page({ params }: PageProps<"/admin/cotizaciones/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const data = await getQuote(id);
  if (!data) notFound();

  const { quote: q, items, revisions } = data;
  const status = q.status as QuoteStatus;
  const client = Array.isArray(q.clients) ? q.clients[0] : q.clients;
  const editable = status === "borrador" && q.is_current;
  const projectId = status === "aceptada" ? await getProjectIdForQuote(q.id) : null;
  const newer = revisions.find((r) => r.is_current && r.id !== q.id);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <Link href="/admin/cotizaciones" className="text-sm underline">← Cotizaciones</Link>
      <div className="mt-3 flex flex-wrap items-baseline gap-3">
        <h1 className="font-display text-3xl font-bold">{q.title}</h1>
        <span className="rounded-full border border-border px-3 py-0.5 text-sm">{QUOTE_STATUS_LABEL[status]}</span>
        <span className="text-sm text-muted">Revisión {q.revision}</span>
      </div>
      <p className="mt-1 text-sm text-muted">
        Cliente: {client ? <Link href={`/admin/clientes/${client.id}`} className="underline">{client.name}</Link> : "—"}
      </p>
      {!q.is_current && newer && (
        <p role="note" className="mt-4 rounded-kv-sm border border-border p-3 text-sm">
          Esta revisión fue reemplazada. La versión vigente es la{" "}
          <Link href={`/admin/cotizaciones/${newer.id}`} className="underline">revisión {revisions.find((r) => r.id === newer.id)?.revision}</Link>.
        </p>
      )}

      <div className="mt-6"><QuoteActions quoteId={q.id} status={status} isCurrent={q.is_current} /></div>
      {status === "borrador" && q.is_current && (
        <p className="mt-2 text-sm text-muted">Guarda el borrador antes de marcarlo como enviado.</p>
      )}
      {status === "aceptada" && (
        <div className="mt-3 flex flex-col gap-3 text-sm">
          <p className="text-muted">La aceptación comercial no equivale a pago confirmado.</p>
          {projectId ? (
            <Link href={`/admin/proyectos/${projectId}`} className="underline">Ver proyecto</Link>
          ) : (
            <form action={createProjectFromQuote.bind(null, q.id)}>
              <button className="rounded-kv-sm bg-action px-4 py-2 text-sm font-medium text-surface">Crear proyecto</button>
            </form>
          )}
        </div>
      )}

      <section className="mt-8" aria-label="Contenido de la cotización">
        {editable ? (
          <QuoteForm
            mode="edit"
            quoteId={q.id}
            defaults={{
              title: q.title, currency: q.currency, tax_rate: Number(q.tax_rate), valid_until: q.valid_until ?? "",
              scope: q.scope ?? "", exclusions: q.exclusions ?? "",
              items: items.map((i) => ({ description: i.description, quantity: Number(i.quantity), unit_price: Number(i.unit_price) })),
            }}
          />
        ) : (
          <>
            <dl className="divide-y divide-border text-sm">
              {([
                ["Vigente hasta", q.valid_until ? formatDay(q.valid_until) : "—"],
                ["Enviada", q.sent_at ? formatDate(q.sent_at) : "—"],
                ["Respuesta registrada", q.decided_at ? formatDate(q.decided_at) : "—"],
              ] as const).map(([k, v]) => (
                <div key={k} className="grid gap-1 py-2 sm:grid-cols-[11rem_1fr]"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
            <h2 className="mt-6 font-display text-xl font-bold">Alcance</h2>
            <p className="mt-2 whitespace-pre-wrap">{q.scope || "—"}</p>
            {q.exclusions && (<><h2 className="mt-6 font-display text-xl font-bold">Exclusiones</h2><p className="mt-2 whitespace-pre-wrap">{q.exclusions}</p></>)}

            <h2 className="mt-6 font-display text-xl font-bold">Partidas</h2>
            <div className="mt-2 overflow-x-auto rounded-kv-md border border-border">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-muted">
                  <tr>{["Descripción", "Cant.", "Precio unit.", "Importe"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {items.map((i) => (
                    <tr key={i.id} className="border-b border-border last:border-0">
                      <td className="px-4 py-3">{i.description}</td>
                      <td className="px-4 py-3">{Number(i.quantity)}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{formatMoney(i.unit_price, q.currency)}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{formatMoney(Number(i.quantity) * Number(i.unit_price), q.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <dl className="mt-4 ml-auto grid max-w-xs grid-cols-2 gap-y-1 text-sm">
              <dt className="text-muted">Subtotal</dt><dd className="text-right">{formatMoney(q.subtotal, q.currency)}</dd>
              <dt className="text-muted">Impuestos ({Number(q.tax_rate)}%)</dt><dd className="text-right">{formatMoney(q.taxes, q.currency)}</dd>
              <dt className="font-medium">Total</dt><dd className="text-right font-medium">{formatMoney(q.total, q.currency)}</dd>
            </dl>
          </>
        )}
      </section>

      {revisions.length > 1 && (
        <section className="mt-10" aria-labelledby="revs">
          <h2 id="revs" className="font-display text-xl font-bold">Revisiones</h2>
          <ul className="mt-2 text-sm">
            {revisions.map((r) => (
              <li key={r.id} className="py-1">
                {r.id === q.id ? <strong>Revisión {r.revision} (esta)</strong> : <Link href={`/admin/cotizaciones/${r.id}`} className="underline">Revisión {r.revision}</Link>}
                {" · "}{QUOTE_STATUS_LABEL[r.status as QuoteStatus]}{r.is_current && " · vigente"}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
