import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { getPublicPortfolio } from "@/features/projects/portfolio";

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const showProjects = (await getPublicPortfolio()).length > 0;

  return (
    <div className="min-h-screen bg-surface">
      <SiteHeader showProjects={showProjects} />
      {children}
      <SiteFooter showProjects={showProjects} />
    </div>
  );
}
