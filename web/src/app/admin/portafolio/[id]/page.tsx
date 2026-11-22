import { notFound } from "next/navigation";
import { btn, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { deletePortfolioAction } from "@/features/portfolio/actions";
import { portfolioImageUrl } from "@/features/portfolio/image";
import { PortfolioForm } from "@/features/portfolio/portfolio-form";
import { getPortfolioProject } from "@/features/portfolio/queries";

export const instant = false;

export default async function Page({ params }: PageProps<"/admin/portafolio/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const project = await getPortfolioProject(id);
  if (!project) notFound();
  return (
    <main className="max-w-none">
      <PageHeader crumbs={[{ label: "Portafolio", href: "/admin/portafolio" }, { label: project.name }]} title={project.name} />
      <PortfolioForm project={project} imageUrl={project.image_path ? portfolioImageUrl(project.image_path) : undefined} />
      <form action={deletePortfolioAction.bind(null, project.id)} className="mt-6 max-w-2xl">
        <p className="mb-2 text-sm text-muted">Eliminar borra el proyecto y su imagen. No se puede deshacer.</p>
        <button type="submit" className={`${btn} text-danger`}>Eliminar proyecto</button>
      </form>
    </main>
  );
}
