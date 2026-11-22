import Image from "next/image";
import Link from "next/link";
import { ButtonLink, PageFrame, PageIntro } from "@/components/ui/page";
import { serviceHref, serviceList, type Service } from "./catalog";
import { AutomationPreview, SoftwarePreview, WebPreview } from "./previews";

const sectionTitle = "font-display text-[clamp(1.7rem,3vw,2.45rem)] leading-tight font-semibold tracking-[-0.035em]";
const linkFocus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-iris";
const PREVIEWS = {
  "desarrollo-web": {
    title: "Una web que se adapta a cada pantalla.",
    lead: "Alterna entre escritorio y móvil para ver cómo cambian la navegación y la distribución del contenido.",
    features: ["Diseño adaptable", "Navegación en móvil", "Jerarquía del contenido"],
    Demo: WebPreview,
  },
  software: {
    title: "El trabajo de tu equipo, en una sola vista.",
    lead: "Filtra las tareas por estado y marca una como lista para ver cómo se actualiza el panel.",
    features: ["Seguimiento de tareas", "Responsables visibles", "Filtros por estado"],
    Demo: SoftwarePreview,
  },
  automatizacion: {
    title: "De una solicitud al equipo correcto.",
    lead: "Prueba una solicitud completa y otra sin correo para ver cómo responde el mismo flujo.",
    features: ["Validación de datos", "Registro de solicitudes", "Avisos y revisión manual"],
    Demo: AutomationPreview,
  },
} as const;

function ServiceArtwork({ service }: { service: Service }) {
  const frameAspectRatio = 16 / 10;
  const imageAspectRatio = service.image.width / service.image.height;
  const width = Math.min(1, imageAspectRatio / frameAspectRatio) * 100;

  return (
    <div
      className="relative isolate grid aspect-[16/10] w-full place-items-center overflow-hidden rounded-[16px]"
      style={{ background: "radial-gradient(ellipse at center, rgb(93 75 224 / 9%), transparent 69%)" }}
    >
      <div className="service-visual-frame" style={{ width: `${width}%` }}>
        <Image
          {...service.image}
          alt=""
          sizes="(min-width: 1024px) 208px, 152px"
          className="h-auto w-full"
        />
      </div>
    </div>
  );
}

export function ServicesPage() {
  return (
    <PageFrame>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <PageIntro
          title="Servicios digitales"
          lead="Presenta tu negocio, ordena tu operación o reduce tareas manuales."
        />
        <ButtonLink href="/contacto" secondary>Necesito orientación <span aria-hidden="true">↗</span></ButtonLink>
      </div>

      <ul role="list" className="mt-9 divide-y divide-border border-y border-border sm:mt-12">
        {serviceList.map((service) => (
          <li key={service.slug} className="min-w-0">
            <Link
              href={serviceHref(service)}
              aria-labelledby={`directory-${service.slug}`}
              className={`group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl px-2 py-5 hover:bg-iris-pale/25 motion-safe:transition-colors motion-safe:duration-300 sm:grid-cols-[152px_minmax(0,1fr)_auto] sm:gap-6 sm:px-4 lg:grid-cols-[208px_minmax(0,1fr)_auto] lg:gap-8 ${linkFocus}`}
            >
              <div className="hidden sm:block">
                <ServiceArtwork service={service} />
              </div>
              <div className="min-w-0">
                <h2 id={`directory-${service.slug}`} className="font-display text-[24px] leading-tight font-semibold tracking-[-0.03em] lg:text-[29px]">
                  {service.title}
                </h2>
                <p className="mt-2 max-w-[55ch] text-[15px] leading-relaxed text-muted">{service.summary}</p>
                <p className="mt-2 hidden text-[13px] leading-relaxed text-muted lg:block">{service.examples}</p>
              </div>
              <span aria-hidden="true" className="flex items-center gap-2 text-[14px] font-semibold text-iris">
                <span className="hidden sm:inline">Explorar</span> <span className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:translate-x-0.5">↗</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </PageFrame>
  );
}

export function ServicePage({ service }: { service: Service }) {
  const related = serviceList.filter((item) => item.slug !== service.slug);
  const preview = PREVIEWS[service.slug];
  const contact = `/contacto?servicio=${service.slug}`;
  const Demo = preview.Demo;

  return (
    <PageFrame>
      <nav aria-label="Ruta de navegación">
        <Link href="/servicios" className={`inline-flex min-h-10 items-center gap-2 rounded-sm text-[14px] font-semibold text-muted underline-offset-4 hover:text-iris hover:underline ${linkFocus}`}>
          <span aria-hidden="true">←</span> Todos los servicios
        </Link>
      </nav>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 lg:mt-7">
        <PageIntro title={service.title} lead={service.intro} />
        <ButtonLink href={contact}>{service.action} <span aria-hidden="true">↗</span></ButtonLink>
      </div>

      <nav aria-label="En este servicio" className="mt-8 flex flex-wrap gap-x-6 gap-y-1 border-y border-border py-1.5 sm:mt-12">
        {[
          ["#ejemplo", "Ejemplo"],
          ["#alcance", "Para quién"],
          ["#entregables", "Entregables"],
        ].map(([href, title]) => (
          <a key={href} href={href} className={`inline-flex min-h-11 items-center rounded-sm text-[14px] font-semibold text-muted underline-offset-4 hover:text-iris hover:underline ${linkFocus}`}>{title}</a>
        ))}
      </nav>

      <section id="ejemplo" aria-labelledby="service-preview-title" className="grid min-w-0 scroll-mt-28 items-center gap-7 border-b border-border py-10 sm:gap-9 sm:py-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-[clamp(36px,5vw,76px)] lg:py-[72px]">
        <div className="min-w-0 lg:col-start-2 lg:row-start-1">
          <h2 id="service-preview-title" className="max-w-[15ch] text-balance font-display text-[clamp(1.8rem,3.2vw,2.75rem)] leading-[1.12] font-semibold tracking-[-0.04em]">{preview.title}</h2>
          <p className="mt-4 max-w-[40ch] text-[15px] leading-relaxed text-muted sm:text-[16px]">{preview.lead}</p>
          <ul role="list" className="mt-6 hidden max-w-[300px] divide-y divide-border border-y border-border text-[14px] font-medium lg:block">
            {preview.features.map((feature) => <li key={feature} className="py-2.5">{feature}</li>)}
          </ul>
        </div>
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <Demo />
        </div>
      </section>

      <div id="alcance" className="grid scroll-mt-28 gap-9 border-b border-border py-9 sm:py-12 lg:grid-cols-[minmax(0,0.73fr)_minmax(0,1.27fr)] lg:gap-[clamp(36px,6vw,94px)]">
        <section aria-labelledby="service-audience">
          <h2 id="service-audience" className={sectionTitle}>Para quién</h2>
          <ul role="list" className="mt-5 grid gap-4">
            {service.audience.map((item) => (
              <li key={item} className="flex gap-3 text-[16px] leading-relaxed text-muted">
                <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-iris" />
                {item}
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="service-outcomes">
          <h2 id="service-outcomes" className={sectionTitle}>Qué resolvemos</h2>
          <dl className="mt-5 grid gap-x-7 gap-y-6 sm:grid-cols-2">
            {service.outcomes.map(([title, description]) => (
              <div key={title} className="border-t border-border pt-4">
                <dt className="font-display text-[18px] leading-snug font-semibold">{title}</dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-muted">{description}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section id="entregables" aria-labelledby="service-deliverables" className="mt-12 grid scroll-mt-28 items-start gap-8 sm:mt-16 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.78fr)] lg:gap-12">
        <div>
          <h2 id="service-deliverables" className={sectionTitle}>Qué entregamos</h2>
          <ul role="list" className="mt-5 divide-y divide-border border-y border-border">
            {service.deliverables.map((item) => (
              <li key={item} className="flex items-start gap-3 py-4 text-[16px] leading-relaxed">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-iris-pale">
                  <span aria-hidden="true" className="size-[11px] -translate-y-px -rotate-45 scale-y-75 border-b-2 border-l-2 border-muted" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <aside aria-labelledby="service-scope" className="border-l border-border pl-5 sm:pl-6">
          <h3 id="service-scope" className="font-display text-[22px] leading-tight font-semibold tracking-[-0.025em]">Alcance del servicio</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-[16px]">{service.scope}</p>
          <div className="mt-5">
            <ButtonLink href={contact}>{service.action} <span aria-hidden="true">↗</span></ButtonLink>
          </div>
        </aside>
      </section>

      <nav aria-label="Otros servicios" className="mt-12 flex flex-wrap gap-x-5 gap-y-1 border-t border-border pt-5 sm:mt-16 sm:items-center">
        <p className="text-[14px] font-semibold">Otros servicios</p>
        <ul role="list" className="flex flex-wrap gap-x-5 gap-y-1">
          {related.map((item) => (
            <li key={item.slug}>
              <Link href={serviceHref(item)} className={`inline-flex min-h-11 items-center gap-2 rounded-sm text-[14px] font-medium text-iris underline-offset-4 hover:underline ${linkFocus}`}>
                {item.title}<span aria-hidden="true">↗</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </PageFrame>
  );
}
