import Link from "next/link";
import { requireAdmin } from "@/features/auth/session";
import { listClients } from "@/features/clients/queries";
import { parseFilters } from "@/features/leads/filters";

const field =
  "rounded-kv-sm border border-border bg-surface px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-accent";

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page({ searchParams }: PageProps<"/admin/clientes">) {
  await requireAdmin();
  const { q } = parseFilters(await searchParams); // misma sanitización de búsqueda
  const clients = await listClients(q);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">Clientes</h1>
        <Link href="/admin/clientes/nuevo" className="rounded-kv-sm bg-action px-4 py-2 text-sm font-medium text-surface">Nuevo cliente</Link>
      </div>

      <form method="get" className="mt-6 flex items-end gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="q" className="text-sm font-medium">Buscar</label>
          <input id="q" name="q" defaultValue={q} placeholder="Nombre, empresa o correo" className={`${field} w-72`} />
        </div>
        <button type="submit" className="rounded-kv-sm bg-action px-4 py-2 text-sm font-medium text-surface">Buscar</button>
        {q && <Link href="/admin/clientes" className="py-2 text-sm underline">Limpiar</Link>}
      </form>

      {clients.length === 0 ? (
        <p className="mt-6 rounded-kv-md border border-border p-6 text-muted">
          {q ? "No hay clientes con esa búsqueda." : "Aún no hay clientes. Se crean desde una oportunidad o con «Nuevo cliente»."}
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-kv-md border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-muted">
              <tr>{["Nombre", "Empresa", "Correo"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-medium"><Link href={`/admin/clientes/${c.id}`} className="underline">{c.name}</Link></td>
                  <td className="px-4 py-3">{c.company_name ?? "—"}</td>
                  <td className="px-4 py-3">{c.email ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
