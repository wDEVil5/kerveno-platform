import Link from "next/link";
import { btn, btnPrimary, card, EmptyState, PageHeader, StatusBadge, td, th } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { setPortfolioVisibilityAction } from "@/features/portfolio/actions";
import { getPortfolioVisibility, listPortfolio } from "@/features/portfolio/queries";

export const instant = false;

export default async function Page({ searchParams }: PageProps<"/admin/portafolio">) {
  await requireAdmin();
  const [projects, visible, { error }] = await Promise.all([listPortfolio(), getPortfolioVisibility(), searchParams]);
  const published = projects.filter((p) => p.status === "publicado").length;
  return (
    <main>
      <PageHeader
        title="Portafolio"
        description="Con la sección visible, los proyectos publicados aparecen en la portada y en /proyectos. Los borradores quedan ocultos."
        actions={<Link href="/admin/portafolio/nuevo" className={btnPrimary}>Nuevo proyecto</Link>}
      />
      <section aria-label="Sección en el sitio" className={`${card} mb-6 flex flex-wrap items-center justify-between gap-4 p-4`}>
        <div className="grid gap-1 text-sm">
          <h2 className="font-medium">Sección «Proyectos» en el sitio</h2>
          <StatusBadge tone={!visible ? "neutral" : published ? "success" : "warning"}>
            {!visible ? "Oculta" : published ? "Visible" : "Activada, sin proyectos publicados"}
          </StatusBadge>
          <p className="text-muted">
            {!visible
              ? "No aparece en el menú, el pie, la portada ni en /proyectos."
              : published ? "Aparece en el menú, el pie, la portada y en /proyectos." : "Seguirá oculta hasta que publiques al menos un proyecto."}
          </p>
          {error && <p role="alert" className="text-danger">No se pudo cambiar la visibilidad. Inténtalo de nuevo.</p>}
        </div>
        <form action={setPortfolioVisibilityAction.bind(null, !visible)}>
          <button type="submit" className={btn}>{visible ? "Ocultar sección" : "Mostrar sección"}</button>
        </form>
      </section>
      {projects.length === 0 ? (
        <EmptyState title="Aún no hay proyectos" text="Agrega tus proyectos y publícalos; después activa la sección para mostrarlos en el sitio." />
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
