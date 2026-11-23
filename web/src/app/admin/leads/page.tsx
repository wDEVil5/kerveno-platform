import Link from "next/link";
import { EmptyState, PageHeader, StatusBadge, Tabs, card, field, btn, td, th } from "@/components/admin/ui";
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

      {rows.length === 0 ? (
        <EmptyState
          title={q ? "Sin resultados" : "No hay oportunidades en esta etapa"}
          text={q ? "Prueba con otro nombre, correo o empresa." : "Cuando alguien envíe el formulario de contacto, aparecerá aquí."}
        />
      ) : (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border">
              <tr>
                <th scope="col" className={th}>Oportunidad</th>
                <th scope="col" className={`${th} hidden md:table-cell`}>Contacto</th>
                <th scope="col" className={th}>Etapa</th>
                <th scope="col" className={`${th} text-right`}>Recibida</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((l) => (
                <tr key={l.id} className="hover:bg-foreground/3">
                  <td className={`${td} max-w-xs`}>
                    <Link href={`/admin/leads/${l.id}`} className="block font-medium hover:underline">{l.name}</Link>
                    <span className="block truncate text-muted">{l.organization_name ? `${l.organization_name} · ` : ""}{l.need}</span>
                  </td>
                  <td className={`${td} hidden text-muted md:table-cell`}>{l.email}</td>
                  <td className={td}><StatusBadge tone={LEAD_TONE[l.status as LeadStatus]}>{STATUS_LABEL[l.status as LeadStatus]}</StatusBadge></td>
                  <td className={`${td} whitespace-nowrap text-right text-muted`}>{ago(l.created_at, now)}</td>
                </tr>
              ))}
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
