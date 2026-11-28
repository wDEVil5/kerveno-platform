import Link from "next/link";
import { btn, btnPrimary, card, EmptyState, PageHeader, StatusBadge } from "@/components/admin/ui";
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
      {projects.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="text-muted">Tus proyectos <span className="tabular-nums">· {projects.length}</span></p>
          <p className="text-xs text-muted">{published} publicados · {projects.length - published} borradores</p>
        </div>
      )}
      {projects.length === 0 ? (
        <EmptyState title="Aún no hay proyectos" text="Agrega tus proyectos y publícalos; después activa la sección para mostrarlos en el sitio." />
      ) : (
        <ul role="list" className="grid gap-2.5">
          {projects.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/portafolio/${p.id}`} className={`${card} group grid min-w-0 gap-3 p-4 transition-[border-color,background-color] duration-200 hover:border-accent/40 hover:bg-soft/25 focus-visible:outline-2 focus-visible:outline-accent sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5`}>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="truncate text-sm font-semibold group-hover:text-accent">{p.name}</span>
                    <span className="text-xs text-muted">{p.kind === "client" ? "Caso de cliente" : p.kind === "own" ? "Proyecto propio" : "Concepto ilustrativo"}</span>
                  </span>
                  <span className="mt-1 block truncate text-sm text-muted">{p.summary}</span>
                  {p.categories?.length > 0 && <span className="mt-2 block truncate text-xs text-muted">{p.categories.join(" · ")}</span>}
                </span>
                <span className="flex items-center justify-between gap-4 border-t border-border/70 pt-3 sm:justify-end sm:border-0 sm:pt-0">
                  <StatusBadge tone={p.status === "publicado" ? "success" : "neutral"}>{p.status === "publicado" ? "Publicado" : "Borrador"}</StatusBadge>
                  <span className="text-xs text-muted">Orden {p.sort_order}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
