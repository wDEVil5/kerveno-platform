import Link from "next/link";
import { requireAdmin } from "@/features/auth/session";
import { formatDay } from "@/features/leads/format";
import { listProjects, PROJECTS_PAGE_SIZE } from "@/features/projects/queries";
import { PROJECT_STATUSES, PROJECT_STATUS_LABEL, type ProjectStatus } from "@/features/projects/status";

const field =
  "rounded-kv-sm border border-border bg-surface px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-accent";

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page({ searchParams }: PageProps<"/admin/proyectos">) {
  await requireAdmin();
  const sp = await searchParams;
  const raw = Array.isArray(sp.status) ? sp.status[0] : sp.status;
  const status = (PROJECT_STATUSES as readonly string[]).includes(raw ?? "") ? (raw as ProjectStatus) : null;
  const rawPage = Array.isArray(sp.page) ? sp.page[0] : sp.page;
  const page = Math.min(1000, Math.max(1, parseInt(rawPage ?? "1", 10) || 1));
  const { rows, total } = await listProjects(status, page);
  const pages = Math.max(1, Math.ceil(total / PROJECTS_PAGE_SIZE));
  const href = (p: number) => `/admin/proyectos?${new URLSearchParams({ ...(status ? { status } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">Proyectos</h1>
        <Link href="/admin/proyectos/nuevo" className="rounded-kv-sm border border-border px-4 py-2 text-sm font-medium">
          Proyecto por excepción
        </Link>
      </div>
      <p className="mt-2 text-sm text-muted">Los proyectos se crean desde una cotización aceptada.</p>

      <form method="get" className="mt-6 flex items-end gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="status" className="text-sm font-medium">Estado</label>
          <select id="status" name="status" defaultValue={status ?? ""} className={field}>
            <option value="">Todos</option>
            {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{PROJECT_STATUS_LABEL[s]}</option>)}
          </select>
        </div>
        <button type="submit" className="rounded-kv-sm bg-action px-4 py-2 text-sm font-medium text-surface">Filtrar</button>
        {status && <Link href="/admin/proyectos" className="py-2 text-sm underline">Limpiar</Link>}
      </form>

      <p className="mt-6 text-sm text-muted" aria-live="polite">{total} {total === 1 ? "proyecto" : "proyectos"}</p>

      {rows.length === 0 ? (
        <p className="mt-4 rounded-kv-md border border-border p-6 text-muted">
          {status ? "No hay proyectos con este estado." : "Aún no hay proyectos."}
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-kv-md border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-muted">
              <tr>{["Proyecto", "Cliente", "Estado", "Entrega estimada"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const client = Array.isArray(p.clients) ? p.clients[0] : p.clients;
                return (
                  <tr key={p.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-medium"><Link href={`/admin/proyectos/${p.id}`} className="underline">{p.name}</Link></td>
                    <td className="px-4 py-3">{client?.name ?? "—"}</td>
                    <td className="px-4 py-3">{PROJECT_STATUS_LABEL[p.status as ProjectStatus] ?? p.status}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{p.due_at ? formatDay(p.due_at) : "—"}</td>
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
