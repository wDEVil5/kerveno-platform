import Link from "next/link";
import { notFound } from "next/navigation";
import { Facts, PageHeader, Panel, StatusBadge, btnPrimary, card, td, th } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { formatDate, formatDay } from "@/features/leads/format";
import { createProjectFromQuote } from "@/features/projects/actions";
import { getProjectIdForQuote } from "@/features/projects/queries";
import { formatMoney } from "@/features/quotes/money";
import { getQuote } from "@/features/quotes/queries";
import { QuoteActions } from "@/features/quotes/quote-actions";
import { QuoteForm } from "@/features/quotes/quote-form";
import { QUOTE_STATUS_LABEL, QUOTE_TONE, type QuoteStatus } from "@/features/quotes/status";
import { validity } from "@/features/quotes/validity";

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
  const newer = revisions.find((r) => r.is_current && r.id !== q.id);
  const projectId = status === "aceptada" ? await getProjectIdForQuote(q.id) : null;
  const v = validity(status, q.valid_until, new Date());

  return (
    <main>
      <PageHeader
        crumbs={[{ label: "Cotizaciones", href: "/admin/cotizaciones" }, { label: q.title }]}
        title={<span className="flex flex-wrap items-center gap-3">{q.title}<StatusBadge tone={QUOTE_TONE[status]}>{QUOTE_STATUS_LABEL[status]}</StatusBadge></span>}
        description={<>Revisión {q.revision} · {client ? <Link href={`/admin/clientes/${client.id}`} className="underline">{client.name}</Link> : "—"}</>}
      />

      {!q.is_current && newer && (
        <p role="note" className="mb-6 rounded-kv-sm border border-border p-3 text-sm">
          Esta revisión fue reemplazada. La versión vigente es la{" "}
          <Link href={`/admin/cotizaciones/${newer.id}`} className="underline">revisión {revisions.find((r) => r.id === newer.id)?.revision}</Link>.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_19rem] lg:items-start">
        <div className="min-w-0">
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
            <div className="flex flex-col gap-6">
              <Panel title="Alcance">
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{q.scope || "—"}</p>
                {q.exclusions && (
                  <div className="mt-4 border-t border-border pt-4">
                    <h3 className="text-xs font-medium text-muted">Exclusiones</h3>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{q.exclusions}</p>
                  </div>
                )}
              </Panel>

              <section className={`${card} overflow-x-auto`} aria-label="Partidas">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border">
                    <tr>
                      <th scope="col" className={th}>Partida</th>
                      <th scope="col" className={`${th} text-right`}>Cant.</th>
                      <th scope="col" className={`${th} text-right`}>Precio</th>
                      <th scope="col" className={`${th} text-right`}>Importe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {items.map((i) => (
                      <tr key={i.id}>
                        <td className={td}>{i.description}</td>
                        <td className={`${td} text-right tabular-nums`}>{Number(i.quantity)}</td>
                        <td className={`${td} whitespace-nowrap text-right tabular-nums`}>{formatMoney(i.unit_price, q.currency)}</td>
                        <td className={`${td} whitespace-nowrap text-right tabular-nums`}>{formatMoney(Number(i.quantity) * Number(i.unit_price), q.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-20">
          <Panel title="Siguiente paso">
            <QuoteActions quoteId={q.id} status={status} isCurrent={q.is_current} />
            {status === "aceptada" && (
              <div className="mt-4 border-t border-border pt-4 text-sm">
                <p className="mb-3 text-muted">La aceptación comercial no equivale a un pago confirmado.</p>
                {projectId ? (
                  <Link href={`/admin/proyectos/${projectId}`} className="underline">Ver proyecto</Link>
                ) : (
                  <form action={createProjectFromQuote.bind(null, q.id)}>
                    <button className={`${btnPrimary} w-full`}>Crear proyecto</button>
                  </form>
                )}
              </div>
            )}
          </Panel>

          <Panel title="Resumen">
            <p className="font-display text-3xl font-semibold tabular-nums">{formatMoney(q.total, q.currency)}</p>
            <dl className="mt-3 flex flex-col gap-1 text-sm">
              <div className="flex justify-between gap-2"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{formatMoney(q.subtotal, q.currency)}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-muted">Impuestos ({Number(q.tax_rate)}%)</dt><dd className="tabular-nums">{formatMoney(q.taxes, q.currency)}</dd></div>
            </dl>
            <div className="mt-4 border-t border-border pt-4">
              <Facts items={[
                ["Vigencia", v ? <StatusBadge key="v" tone={v.tone}>{v.text}</StatusBadge> : (q.valid_until ? formatDay(q.valid_until) : null)],
                ["Enviada", q.sent_at ? formatDate(q.sent_at) : null],
                ["Respuesta", q.decided_at ? formatDate(q.decided_at) : null],
              ]} />
            </div>
          </Panel>

          {revisions.length > 1 && (
            <Panel title="Revisiones">
              <ul className="flex flex-col gap-2 text-sm">
                {revisions.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-2">
                    {r.id === q.id ? <strong>Revisión {r.revision} (esta)</strong> : <Link href={`/admin/cotizaciones/${r.id}`} className="underline">Revisión {r.revision}</Link>}
                    <span className="text-muted">{QUOTE_STATUS_LABEL[r.status as QuoteStatus]}{r.is_current && " · vigente"}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </aside>
      </div>
    </main>
  );
}
