import Link from "next/link";
import { EmptyState, PageHeader, StatusBadge, btn, btnPrimary, card, field } from "@/components/admin/ui";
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
        description="Sigue cada propuesta desde el borrador hasta la respuesta."
        actions={<Link href="/admin/cotizaciones/nueva" className={btnPrimary}>Nueva cotización</Link>}
      />

      <section aria-label="Flujo de cotizaciones" className="mb-5">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">Flujo de propuestas</h2>
          <Link href={href("todas")} aria-current={tab.key === "todas" ? "page" : undefined} className="min-h-10 rounded-sm px-1 text-sm font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent">
            Ver todas <span className="tabular-nums">({countInTab(QUOTE_TABS[0], counts)})</span>
          </Link>
        </div>
        <ul role="list" className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          {[
            { key: "borradores", label: "Borradores", note: "Por completar" },
            { key: "enviadas", label: "Enviadas", note: "Seguimiento" },
            { key: "aceptadas", label: "Aceptadas", note: "Crear proyecto" },
            { key: "cerradas", label: "Cerradas", note: "Rechazadas o vencidas" },
          ].map((stage) => {
            const definition = QUOTE_TABS.find((item) => item.key === stage.key)!;
            const active = tab.key === stage.key;
            return (
              <li key={stage.key}>
                <Link
                  href={href(stage.key)}
                  aria-current={active ? "page" : undefined}
                  className={`${card} group flex min-h-27 flex-col justify-between p-3.5 transition-[border-color,background-color] duration-200 hover:border-accent/45 hover:bg-soft/35 focus-visible:outline-2 focus-visible:outline-accent sm:min-h-31 sm:p-4 ${active ? "border-accent/55 bg-soft/55" : ""}`}
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium">{stage.label}</span>
                    <span className={`font-display text-2xl font-semibold tabular-nums ${active ? "text-accent" : "text-foreground"}`}>{countInTab(definition, counts)}</span>
                  </span>
                  <span className="flex items-center justify-between gap-2 text-xs text-muted">
                    {stage.note}<span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <form method="get" className="my-4 flex flex-wrap items-center gap-2">
        {tab.key !== "todas" && <input type="hidden" name="tab" value={tab.key} />}
        <label htmlFor="q" className="sr-only">Buscar cotizaciones</label>
        <input id="q" name="q" defaultValue={q} placeholder="Buscar por título" className={`${field} max-w-sm`} />
        <button type="submit" className={btn}>Buscar</button>
        {q && <Link href={href(tab.key)} className="text-sm text-muted underline">Quitar búsqueda</Link>}
      </form>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-muted">{q ? "Resultados" : tab.label} <span className="tabular-nums">· {total}</span></p>
        <p className="text-xs text-muted">Se muestra la revisión vigente de cada cotización.</p>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title={q ? "Sin resultados" : "No hay cotizaciones en este estado"}
          text={q ? "Prueba con otro título." : "Las cotizaciones se crean desde la ficha de una oportunidad o con el botón «Nueva cotización»."}
          action={!q && <Link href="/admin/cotizaciones/nueva" className={btn}>Nueva cotización</Link>}
        />
      ) : (
        <ul role="list" className="grid gap-2.5">
          {rows.map((r) => {
            const client = Array.isArray(r.clients) ? r.clients[0] : r.clients;
            const v = validity(r.status, r.valid_until, now);
            return (
              <li key={r.id}>
                <Link href={`/admin/cotizaciones/${r.id}`} className={`${card} group grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 p-4 transition-[border-color,background-color] duration-200 hover:border-accent/40 hover:bg-soft/25 focus-visible:outline-2 focus-visible:outline-accent sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-x-6 sm:px-5`}>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold group-hover:text-accent">{r.title}</span>
                    <span className="mt-1 block truncate text-sm text-muted">{client?.name ?? "Sin cliente"}{r.revision > 1 ? ` · revisión ${r.revision}` : ""}</span>
                  </span>
                  <span className="flex flex-col items-start gap-1.5 sm:items-end">
                    <StatusBadge tone={QUOTE_TONE[r.status as QuoteStatus]}>{QUOTE_STATUS_LABEL[r.status as QuoteStatus]}</StatusBadge>
                    {v ? <StatusBadge tone={v.tone}>{v.text}</StatusBadge> : <span className="text-xs text-muted">{r.valid_until ? `Vigencia: ${formatDay(r.valid_until)}` : "Sin fecha de vigencia"}</span>}
                  </span>
                  <span className="col-span-2 flex items-center justify-between border-t border-border/70 pt-3 sm:col-span-1 sm:min-w-36 sm:justify-end sm:border-0 sm:pt-0">
                    <span className="text-xs text-muted sm:hidden">Total</span>
                    <span className="font-display text-lg font-semibold tabular-nums">{formatMoney(r.total, r.currency)}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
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
