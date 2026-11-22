import Link from "next/link";
import { requireAdmin } from "@/features/auth/session";
import { PAGE_SIZE, parseFilters } from "@/features/leads/filters";
import { formatDate } from "@/features/leads/format";
import { listLeads } from "@/features/leads/queries";
import { LEAD_STATUSES, STATUS_LABEL, type LeadStatus } from "@/features/leads/status";

const field =
  "rounded-kv-sm border border-border bg-surface px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-accent";

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const filters = parseFilters(await searchParams);
  const { rows, total } = await listLeads(filters);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const href = (page: number) => {
    const p = new URLSearchParams();
    if (filters.status) p.set("status", filters.status);
    if (filters.q) p.set("q", filters.q);
    if (page > 1) p.set("page", String(page));
    const qs = p.toString();
    return qs ? `/admin?${qs}` : "/admin";
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold">Oportunidades</h1>

      <form method="get" className="mt-6 flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="q" className="text-sm font-medium">Buscar</label>
          <input id="q" name="q" defaultValue={filters.q} placeholder="Nombre, correo o empresa" className={`${field} w-72`} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="status" className="text-sm font-medium">Estado</label>
          <select id="status" name="status" defaultValue={filters.status ?? ""} className={field}>
            <option value="">Todos</option>
            {LEAD_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </div>
        <button type="submit" className="rounded-kv-sm bg-action px-4 py-2 text-sm font-medium text-surface">Filtrar</button>
        {(filters.q || filters.status) && <Link href="/admin" className="py-2 text-sm underline">Limpiar</Link>}
      </form>

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {total} {total === 1 ? "oportunidad" : "oportunidades"}
      </p>

      {rows.length === 0 ? (
        <p className="mt-4 rounded-kv-md border border-border p-6 text-muted">
          {filters.q || filters.status ? "No hay oportunidades con estos filtros." : "Aún no hay solicitudes."}
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-kv-md border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Recibido</th>
                <th scope="col" className="px-4 py-3 font-medium">Nombre</th>
                <th scope="col" className="px-4 py-3 font-medium">Empresa</th>
                <th scope="col" className="px-4 py-3 font-medium">Correo</th>
                <th scope="col" className="px-4 py-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((l) => (
                <tr key={l.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 whitespace-nowrap">{formatDate(l.created_at)}</td>
                  <td className="px-4 py-3 font-medium">
                    <Link href={`/admin/leads/${l.id}`} className="underline">{l.name}</Link>
                  </td>
                  <td className="px-4 py-3">{l.organization_name ?? "—"}</td>
                  <td className="px-4 py-3">{l.email}</td>
                  <td className="px-4 py-3">{STATUS_LABEL[l.status as LeadStatus] ?? l.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Paginación" className="mt-4 flex items-center gap-4 text-sm">
          {filters.page > 1 && <Link href={href(filters.page - 1)} className="underline">← Anterior</Link>}
          <span className="text-muted">Página {filters.page} de {pages}</span>
          {filters.page < pages && <Link href={href(filters.page + 1)} className="underline">Siguiente →</Link>}
        </nav>
      )}
    </main>
  );
}
