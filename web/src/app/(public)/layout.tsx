import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen bg-surface">
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
