import type { Metadata } from "next";
import { Suspense } from "react";
import { PageFrame, PageIntro } from "@/components/ui/page";
import { LeadForm } from "@/features/leads/lead-form";
import { serviceList } from "@/features/services/catalog";

export const metadata: Metadata = { title: "Cuéntanos tu proyecto" };

const STEPS = [
  ["Leemos tu solicitud", "Revisamos el contexto y vemos si podemos ayudarte."],
  ["Conversamos contigo", "Aclaramos objetivos, restricciones y prioridades."],
  ["Preparamos una propuesta", "Definimos el alcance, los entregables y las condiciones."],
] as const;

function NextSteps() {
  return (
    <aside aria-labelledby="project-next-heading" className="max-w-[400px] border-t border-border pt-7 lg:sticky lg:top-28 lg:col-start-1 lg:row-start-2 lg:self-start">
      <h2 id="project-next-heading" className="font-display text-[22px] leading-tight font-semibold tracking-[-0.02em]">
        Qué pasa después
      </h2>

      <ol role="list" className="mt-6">
        {STEPS.map(([title, description], index) => (
          <li key={title} className="relative grid grid-cols-[18px_minmax(0,1fr)] gap-x-3 not-last:pb-5">
            {index < STEPS.length - 1 && (
              <span aria-hidden="true" className="absolute top-3 bottom-[-12px] left-[8.5px] w-px bg-iris-soft/45" />
            )}
            <span aria-hidden="true" className="relative mt-[3px] grid size-[18px] place-items-center rounded-full border border-iris-soft/60 bg-surface">
              <span className="size-1.5 rounded-full bg-iris" />
            </span>
            <div>
              <h3 className="text-[15px] leading-6 font-semibold">{title}</h3>
              <p className="mt-0.5 text-[14px] leading-relaxed text-muted">{description}</p>
            </div>
          </li>
        ))}
      </ol>
    </aside>
  );
}

async function ProjectRequest({ searchParams }: Pick<PageProps<"/contacto">, "searchParams">) {
  const { servicio } = await searchParams;
  const service = serviceList.find(({ slug }) => slug === servicio);
  return <LeadForm key={service?.slug} defaultObjective={service?.title} />;
}

export default function Page({ searchParams }: PageProps<"/contacto">) {
  return (
    <PageFrame>
      <div className="mx-auto grid max-w-[680px] gap-y-10 lg:max-w-none lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-[clamp(48px,6vw,96px)]">
        <div className="lg:pt-5">
          <p className="mb-4 text-[14px] font-semibold text-iris">Nuevo proyecto</p>
          <PageIntro
            title="Cuéntanos qué quieres construir."
            lead="Comparte tu idea y cómo podemos contactarte. Así podremos preparar la primera conversación."
          />
        </div>

        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Suspense fallback={<p role="status" className="min-h-[260px] rounded-[24px] border border-border bg-surface p-6 text-muted sm:p-9">Preparando el formulario…</p>}>
            <ProjectRequest searchParams={searchParams} />
          </Suspense>
        </div>

        <NextSteps />
      </div>
    </PageFrame>
  );
}
