import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { PortfolioForm } from "@/features/portfolio/portfolio-form";

export const instant = false;

export default async function Page() {
  await requireAdmin();
  return (
    <main className="max-w-none">
      <PageHeader crumbs={[{ label: "Portafolio", href: "/admin/portafolio" }, { label: "Nuevo" }]} title="Nuevo proyecto" />
      <PortfolioForm />
    </main>
  );
}
