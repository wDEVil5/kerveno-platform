import Link from "next/link";
import { EmptyState, PageHeader, btn, btnPrimary, card, field, td, th } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { listClients } from "@/features/clients/queries";
import { parseFilters } from "@/features/leads/filters";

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

      {clients.length === 0 ? (
        <EmptyState
          title={q ? "Sin resultados" : "Aún no hay clientes"}
          text={q ? "Prueba con otro nombre, empresa o correo." : "Convierte una oportunidad en cliente desde su ficha, o crea uno a mano."}
          action={!q && <Link href="/admin/clientes/nuevo" className={btn}>Nuevo cliente</Link>}
        />
      ) : (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border">
              <tr>
                <th scope="col" className={th}>Cliente</th>
                <th scope="col" className={th}>Correo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {clients.map((c) => (
                <tr key={c.id} className="hover:bg-foreground/[0.03]">
                  <td className={td}>
                    <Link href={`/admin/clientes/${c.id}`} className="block font-medium hover:underline">{c.name}</Link>
                    {c.company_name && c.company_name !== c.name && <span className="block text-muted">{c.company_name}</span>}
                  </td>
                  <td className={`${td} text-muted`}>{c.email ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
