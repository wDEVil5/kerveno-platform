import Link from "next/link";
import { EmptyState, PageHeader, StatusBadge, Tabs, btn, btnPrimary, card, field, td, th } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { formatDay } from "@/features/leads/format";
import { formatMoney } from "@/features/quotes/money";
import { listQuotes, quoteStatusCounts, QUOTES_PAGE_SIZE } from "@/features/quotes/queries";
import { QUOTE_STATUS_LABEL, QUOTE_TABS, QUOTE_TONE, type QuoteStatus } from "@/features/quotes/status";
import { validity } from "@/features/quotes/validity";
import { countInTab, tabByKey } from "@/lib/tabs";

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Page({ searchParams }: PageProps<"/admin/cotizaciones">) {
  await requireAdmin();
  const sp = await searchParams;
  const tab = tabByKey(QUOTE_TABS, one(sp.tab));
  const q = one(sp.q).replace(/[,()%*\\]/g, " ").trim().slice(0, 100);
  const page = Math.min(1000, Math.max(1, parseInt(one(sp.page), 10) || 1));
  const [{ rows, total }, counts] = await Promise.all([listQuotes({ statuses: tab.statuses, q, page }), quoteStatusCounts()]);
  const pages = Math.max(1, Math.ceil(total / QUOTES_PAGE_SIZE));
  const now = new Date();

  const href = (t: string, p = 1) => {
    const params = new URLSearchParams();
    if (t !== "todas") params.set("tab", t);
    if (q) params.set("q", q);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/admin/cotizaciones?${qs}` : "/admin/cotizaciones";
  };

  return (
    <main>
      <PageHeader
        title="Cotizaciones"
        description="Solo se muestra la versión vigente de cada una."
        actions={<Link href="/admin/cotizaciones/nueva" className={btnPrimary}>Nueva cotización</Link>}
      />

      <Tabs label="Filtrar por estado" items={QUOTE_TABS.map((t) => ({ label: t.label, href: href(t.key), count: countInTab(t, counts), active: t.key === tab.key }))} />

      <form method="get" className="my-4 flex flex-wrap items-center gap-2">
        {tab.key !== "todas" && <input type="hidden" name="tab" value={tab.key} />}
        <label htmlFor="q" className="sr-only">Buscar cotizaciones</label>
        <input id="q" name="q" defaultValue={q} placeholder="Buscar por título" className={`${field} max-w-sm`} />
        <button type="submit" className={btn}>Buscar</button>
        {q && <Link href={href(tab.key)} className="text-sm text-muted underline">Quitar búsqueda</Link>}
      </form>

      {rows.length === 0 ? (
        <EmptyState
          title={q ? "Sin resultados" : "No hay cotizaciones en este estado"}
          text={q ? "Prueba con otro título." : "Las cotizaciones se crean desde la ficha de una oportunidad o con el botón «Nueva cotización»."}
          action={!q && <Link href="/admin/cotizaciones/nueva" className={btn}>Nueva cotización</Link>}
        />
      ) : (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border">
              <tr>
                <th scope="col" className={th}>Cotización</th>
                <th scope="col" className={th}>Estado</th>
                <th scope="col" className={`${th} text-right`}>Total</th>
                <th scope="col" className={`${th} hidden md:table-cell`}>Vigencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => {
                const client = Array.isArray(r.clients) ? r.clients[0] : r.clients;
                const v = validity(r.status, r.valid_until, now);
                return (
                  <tr key={r.id} className="hover:bg-foreground/3">
                    <td className={`${td} max-w-xs`}>
                      <Link href={`/admin/cotizaciones/${r.id}`} className="block truncate font-medium hover:underline">{r.title}</Link>
                      <span className="block truncate text-muted">{client?.name ?? "—"}{r.revision > 1 ? ` · rev. ${r.revision}` : ""}</span>
                    </td>
                    <td className={td}><StatusBadge tone={QUOTE_TONE[r.status as QuoteStatus]}>{QUOTE_STATUS_LABEL[r.status as QuoteStatus]}</StatusBadge></td>
                    <td className={`${td} whitespace-nowrap text-right tabular-nums`}>{formatMoney(r.total, r.currency)}</td>
                    <td className={`${td} hidden whitespace-nowrap md:table-cell`}>
                      {v ? <StatusBadge tone={v.tone}>{v.text}</StatusBadge> : <span className="text-muted">{r.valid_until ? formatDay(r.valid_until) : "—"}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Paginación" className="mt-4 flex items-center gap-4 text-sm">
          {page > 1 && <Link href={href(tab.key, page - 1)} className="group underline"><span aria-hidden="true" className="kv-arrow kv-arrow-w">←</span> Anterior</Link>}
          <span className="text-muted">Página {page} de {pages}</span>
          {page < pages && <Link href={href(tab.key, page + 1)} className="group underline">Siguiente <span aria-hidden="true" className="kv-arrow kv-arrow-e">→</span></Link>}
        </nav>
      )}
    </main>
  );
}
