import Link from "next/link";
import { btnPrimary, card, EmptyState, PageHeader, StatusBadge, td, th } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { listPortfolio } from "@/features/portfolio/queries";

export const instant = false;

export default async function Page() {
  await requireAdmin();
  const projects = await listPortfolio();
  return (
    <main>
      <PageHeader
        title="Portafolio"
        description="Los proyectos publicados aparecen en la portada y en /proyectos. Los borradores quedan ocultos."
        actions={<Link href="/admin/portafolio/nuevo" className={btnPrimary}>Nuevo proyecto</Link>}
      />
      {projects.length === 0 ? (
        <EmptyState title="Aún no hay proyectos" text="Mientras no publiques ninguno, el sitio muestra los conceptos ilustrativos de ejemplo." />
      ) : (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border"><tr><th className={th}>Proyecto</th><th className={th}>Tipo</th><th className={th}>Estado</th><th className={th}>Orden</th></tr></thead>
            <tbody className="divide-y divide-border">
              {projects.map((p) => (
                <tr key={p.id}>
                  <td className={td}>
                    <Link href={`/admin/portafolio/${p.id}`} className="font-medium hover:underline focus-visible:outline-2 focus-visible:outline-accent">{p.name}</Link>
                    <p className="mt-0.5 max-w-[60ch] truncate text-xs text-muted">{p.summary}</p>
                  </td>
                  <td className={td}>{p.kind === "client" ? "Caso de cliente" : "Concepto"}</td>
                  <td className={td}><StatusBadge tone={p.status === "publicado" ? "success" : "neutral"}>{p.status === "publicado" ? "Publicado" : "Borrador"}</StatusBadge></td>
                  <td className={`${td} tabular-nums`}>{p.sort_order}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
