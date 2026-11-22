import type { Metadata } from "next";
import { PageFrame } from "@/components/ui/page";
import { Projects } from "@/features/home/projects";
import { getPublicPortfolio } from "@/features/projects/portfolio";

export const metadata: Metadata = {
  title: "Portafolio",
  description: "Casos y proyectos de Kerveno.",
};

export default async function Page() {
  return (
    <PageFrame>
      <Projects projects={await getPublicPortfolio()} archive />
    </PageFrame>
  );
}
