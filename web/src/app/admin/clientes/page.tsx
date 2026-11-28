import Link from "next/link";
import { EmptyState, PageHeader, btn, btnPrimary, card, field } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { listClients } from "@/features/clients/queries";
import { parseFilters } from "@/features/leads/filters";
import { formatDateOnly } from "@/features/leads/format";

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page({ searchParams }: PageProps<"/admin/clientes">) {
  await requireAdmin();
  const { q } = parseFilters(await searchParams); // misma sanitización de búsqueda
  const clients = await listClients(q);

  return (
    <main>
      <PageHeader
        title="Clientes"
        description="Se crean desde una oportunidad o a mano."
        actions={<Link href="/admin/clientes/nuevo" className={btnPrimary}>Nuevo cliente</Link>}
      />

      <form method="get" className="mb-4 flex flex-wrap items-center gap-2">
        <label htmlFor="q" className="sr-only">Buscar clientes</label>
        <input id="q" name="q" defaultValue={q} placeholder="Buscar por nombre, empresa o correo" className={`${field} max-w-sm`} />
        <button type="submit" className={btn}>Buscar</button>
        {q && <Link href="/admin/clientes" className="text-sm text-muted underline">Quitar búsqueda</Link>}
      </form>

      {clients.length > 0 && <p className="mb-3 text-sm text-muted">{q ? "Coincidencias" : "Directorio de clientes"}{q && <span className="tabular-nums"> · {clients.length}</span>}</p>}

      {clients.length === 0 ? (
        <EmptyState
          title={q ? "Sin resultados" : "Aún no hay clientes"}
          text={q ? "Prueba con otro nombre, empresa o correo." : "Convierte una oportunidad en cliente desde su ficha, o crea uno a mano."}
          action={!q && <Link href="/admin/clientes/nuevo" className={btn}>Nuevo cliente</Link>}
        />
      ) : (
        <ul role="list" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {clients.map((c) => (
            <li key={c.id}>
              <Link href={`/admin/clientes/${c.id}`} className={`${card} group flex h-full min-w-0 flex-col p-4 transition-[border-color,background-color] duration-200 hover:border-accent/40 hover:bg-soft/25 focus-visible:outline-2 focus-visible:outline-accent`}>
                <span className="flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold group-hover:text-accent">{c.name}</span>
                    {c.company_name && c.company_name !== c.name && <span className="mt-1 block truncate text-sm text-muted">{c.company_name}</span>}
                  </span>
                  <span aria-hidden="true" className="text-muted transition-transform duration-200 group-hover:translate-x-0.5">↗</span>
                </span>
                <span className="mt-4 border-t border-border/70 pt-3 text-sm text-muted">
                  <span className="block truncate">{c.email ?? "Sin correo registrado"}</span>
                  <span className="mt-1 block text-xs">Cliente desde {formatDateOnly(c.created_at)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
