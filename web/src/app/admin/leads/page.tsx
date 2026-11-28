import Link from "next/link";
import { EmptyState, PageHeader, StatusBadge, Tabs, card, field, btn } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { PAGE_SIZE, parseFilters } from "@/features/leads/filters";
import { leadStatusCounts, listLeads } from "@/features/leads/queries";
import { LEAD_TABS, LEAD_TONE, STATUS_LABEL, type LeadStatus } from "@/features/leads/status";
import { ago } from "@/lib/time";
import { countInTab, tabByKey } from "@/lib/tabs";

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page({ searchParams }: PageProps<"/admin/leads">) {
  await requireAdmin();
  const { tab: tabKey, q, page } = parseFilters(await searchParams);
  const tab = tabByKey(LEAD_TABS, tabKey);
  const [{ rows, total }, counts] = await Promise.all([
    listLeads({ statuses: tab.statuses, q, page }),
    leadStatusCounts(),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const now = new Date();

  const href = (t: string, p = 1) => {
    const params = new URLSearchParams();
    if (t !== "todas") params.set("tab", t);
    if (q) params.set("q", q);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/admin/leads?${qs}` : "/admin/leads";
  };

  return (
    <main>
      <PageHeader title="Oportunidades" description="Solicitudes recibidas por el formulario del sitio." />

      <Tabs label="Filtrar por etapa" items={LEAD_TABS.map((t) => ({ label: t.label, href: href(t.key), count: countInTab(t, counts), active: t.key === tab.key }))} />

      <form method="get" className="my-4 flex flex-wrap items-center gap-2">
        {tab.key !== "todas" && <input type="hidden" name="tab" value={tab.key} />}
        <label htmlFor="q" className="sr-only">Buscar oportunidades</label>
        <input id="q" name="q" defaultValue={q} placeholder="Buscar por nombre, correo o empresa" className={`${field} max-w-sm`} />
        <button type="submit" className={btn}>Buscar</button>
        {q && <Link href={href(tab.key)} className="text-sm text-muted underline">Quitar búsqueda</Link>}
      </form>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-muted">{q ? "Resultados" : tab.label} <span className="tabular-nums">· {total}</span></p>
        <p className="text-xs text-muted">Ordenadas desde la más reciente.</p>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title={q ? "Sin resultados" : "No hay oportunidades en esta etapa"}
          text={q ? "Prueba con otro nombre, correo o empresa." : "Cuando alguien envíe el formulario de contacto, aparecerá aquí."}
        />
      ) : (
        <ul role="list" className="grid gap-2.5">
          {rows.map((l) => (
            <li key={l.id}>
              <Link href={`/admin/leads/${l.id}`} className={`${card} group grid min-w-0 gap-3 p-4 transition-[border-color,background-color] duration-200 hover:border-accent/40 hover:bg-soft/25 focus-visible:outline-2 focus-visible:outline-accent sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5`}>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="truncate text-sm font-semibold group-hover:text-accent">{l.name}</span>
                    {l.organization_name && <span className="truncate text-xs text-muted">{l.organization_name}</span>}
                  </span>
                  <span className="mt-1 block truncate text-sm text-muted">{l.need}</span>
                  <span className="mt-2 block truncate text-xs text-muted">{l.email}</span>
                </span>
                <span className="flex items-center justify-between gap-4 border-t border-border/70 pt-3 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                  <StatusBadge tone={LEAD_TONE[l.status as LeadStatus]}>{STATUS_LABEL[l.status as LeadStatus]}</StatusBadge>
                  <span className="text-xs text-muted">{ago(l.created_at, now)}</span>
                </span>
              </Link>
            </li>
          ))}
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
