import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageFrame } from "@/components/ui/page";
import { Projects } from "@/features/home/projects";
import { getPublicPortfolio } from "@/features/projects/portfolio";

export const metadata: Metadata = {
  title: "Portafolio",
  description: "Casos y proyectos de Kerveno.",
};

export default async function Page() {
  const projects = await getPublicPortfolio();
  if (projects.length === 0) notFound();

  return (
    <PageFrame>
      <Projects projects={projects} archive />
    </PageFrame>
  );
}
