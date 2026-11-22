import Link from "next/link";
import { requireAdmin } from "@/features/auth/session";
import { formatDay } from "@/features/leads/format";
import { formatMoney } from "@/features/quotes/money";
import { listQuotes, QUOTES_PAGE_SIZE } from "@/features/quotes/queries";
import { QUOTE_STATUSES, QUOTE_STATUS_LABEL, type QuoteStatus } from "@/features/quotes/status";

const field =
  "rounded-kv-sm border border-border bg-surface px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-accent";

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page({ searchParams }: PageProps<"/admin/cotizaciones">) {
  await requireAdmin();
  const sp = await searchParams;
  const raw = Array.isArray(sp.status) ? sp.status[0] : sp.status;
  const status = (QUOTE_STATUSES as readonly string[]).includes(raw ?? "") ? (raw as QuoteStatus) : null;
  const rawPage = Array.isArray(sp.page) ? sp.page[0] : sp.page;
  const page = Math.min(1000, Math.max(1, parseInt(rawPage ?? "1", 10) || 1));
  const { rows, total } = await listQuotes(status, page);
  const pages = Math.max(1, Math.ceil(total / QUOTES_PAGE_SIZE));
  const href = (p: number) => `/admin/cotizaciones?${new URLSearchParams({ ...(status ? { status } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">Cotizaciones</h1>
        <Link href="/admin/cotizaciones/nueva" className="rounded-kv-sm bg-action px-4 py-2 text-sm font-medium text-surface">
          Nueva cotización
        </Link>
      </div>

      <form method="get" className="mt-6 flex items-end gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="status" className="text-sm font-medium">Estado</label>
          <select id="status" name="status" defaultValue={status ?? ""} className={field}>
            <option value="">Todos</option>
            {QUOTE_STATUSES.map((s) => <option key={s} value={s}>{QUOTE_STATUS_LABEL[s]}</option>)}
          </select>
        </div>
        <button type="submit" className="rounded-kv-sm bg-action px-4 py-2 text-sm font-medium text-surface">Filtrar</button>
        {status && <Link href="/admin/cotizaciones" className="py-2 text-sm underline">Limpiar</Link>}
      </form>

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {total} {total === 1 ? "cotización" : "cotizaciones"} (solo versiones vigentes)
      </p>

      {rows.length === 0 ? (
        <p className="mt-4 rounded-kv-md border border-border p-6 text-muted">
          {status ? "No hay cotizaciones con este estado." : "Aún no hay cotizaciones."}
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-kv-md border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-muted">
              <tr>
                {["Título", "Cliente", "Rev.", "Estado", "Total", "Vigente hasta"].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((q) => {
                const client = Array.isArray(q.clients) ? q.clients[0] : q.clients;
                return (
                  <tr key={q.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-medium"><Link href={`/admin/cotizaciones/${q.id}`} className="underline">{q.title}</Link></td>
                    <td className="px-4 py-3">{client?.name ?? "—"}</td>
                    <td className="px-4 py-3">{q.revision}</td>
                    <td className="px-4 py-3">{QUOTE_STATUS_LABEL[q.status as QuoteStatus] ?? q.status}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatMoney(q.total, q.currency)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{q.valid_until ? formatDay(q.valid_until) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Paginación" className="mt-4 flex items-center gap-4 text-sm">
          {page > 1 && <Link href={href(page - 1)} className="underline">← Anterior</Link>}
          <span className="text-muted">Página {page} de {pages}</span>
          {page < pages && <Link href={href(page + 1)} className="underline">Siguiente →</Link>}
        </nav>
      )}
    </main>
  );
}
