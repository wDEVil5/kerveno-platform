import Link from "next/link";
import { EmptyState, PageHeader, StatusBadge, Tabs, btn, card } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { formatDay } from "@/features/leads/format";
import { listProjects, projectStatusCounts, PROJECTS_PAGE_SIZE } from "@/features/projects/queries";
import { PROJECT_STATUS_LABEL, PROJECT_TABS, PROJECT_TONE, type ProjectStatus } from "@/features/projects/status";
import { daysUntil } from "@/lib/time";
import { countInTab, tabByKey } from "@/lib/tabs";

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const DONE = ["entregado", "cerrado", "cancelado"];

export default async function Page({ searchParams }: PageProps<"/admin/proyectos">) {
  await requireAdmin();
  const sp = await searchParams;
  const tab = tabByKey(PROJECT_TABS, one(sp.tab));
  const page = Math.min(1000, Math.max(1, parseInt(one(sp.page), 10) || 1));
  const [{ rows, total }, counts] = await Promise.all([listProjects(tab.statuses, page), projectStatusCounts()]);
  const pages = Math.max(1, Math.ceil(total / PROJECTS_PAGE_SIZE));
  const now = new Date();

  const href = (t: string, p = 1) => {
    const params = new URLSearchParams();
    if (t !== PROJECT_TABS[0].key) params.set("tab", t);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/admin/proyectos?${qs}` : "/admin/proyectos";
  };

  return (
    <main>
      <PageHeader
        title="Proyectos"
        description="Se crean desde una cotización aceptada."
        actions={<Link href="/admin/proyectos/nuevo" className={btn}>Proyecto por excepción</Link>}
      />

      <Tabs label="Filtrar por estado" items={PROJECT_TABS.map((t) => ({ label: t.label, href: href(t.key), count: countInTab(t, counts), active: t.key === tab.key }))} />

      <div className="mt-4">
        {rows.length > 0 && <p className="mb-3 text-sm text-muted">{tab.label} <span className="tabular-nums">· {total}</span></p>}
        {rows.length === 0 ? (
          <EmptyState title="No hay proyectos aquí" text="Cuando una cotización sea aceptada, podrás crear su proyecto desde la propia cotización." />
        ) : (
          <ul role="list" className="grid gap-2.5">
            {rows.map((p) => {
              const client = Array.isArray(p.clients) ? p.clients[0] : p.clients;
              const d = p.due_at && !DONE.includes(p.status) ? daysUntil(p.due_at, now) : null;
              return (
                <li key={p.id}>
                  <Link href={`/admin/proyectos/${p.id}`} className={`${card} group grid min-w-0 gap-3 p-4 transition-[border-color,background-color] duration-200 hover:border-accent/40 hover:bg-soft/25 focus-visible:outline-2 focus-visible:outline-accent sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5`}>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold group-hover:text-accent">{p.name}</span>
                      <span className="mt-1 block truncate text-sm text-muted">{client?.name ?? "Sin cliente"}</span>
                    </span>
                    <span className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-border/70 pt-3 sm:justify-end sm:border-0 sm:pt-0">
                      <StatusBadge tone={PROJECT_TONE[p.status as ProjectStatus]}>{PROJECT_STATUS_LABEL[p.status as ProjectStatus]}</StatusBadge>
                      {p.due_at ? <span className="flex flex-wrap items-center gap-2 text-xs"><span className="text-muted">Entrega {formatDay(p.due_at)}</span>
                        {d !== null && d < 0 && <StatusBadge tone="danger">Atrasado {-d} {-d === 1 ? "día" : "días"}</StatusBadge>}
                        {d !== null && d >= 0 && d <= 7 && <StatusBadge tone="warning">{d === 0 ? "Hoy" : `En ${d} ${d === 1 ? "día" : "días"}`}</StatusBadge>}
                      </span> : <span className="text-xs text-muted">Sin fecha de entrega</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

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
