import Image from "next/image";
import Link from "next/link";
import { ButtonLink, PageFrame, PageIntro } from "@/components/ui/page";
import { serviceHref, serviceList, type Service } from "./catalog";
import { AutomationPreview, SoftwarePreview, WebPreview } from "./previews";
import { Ico } from "@/features/home/ico";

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
      className="relative isolate grid aspect-16/10 w-full place-items-center overflow-hidden rounded-2xl"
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
        <ButtonLink href="/contacto" secondary>Necesito orientación <span aria-hidden="true" className="kv-arrow kv-arrow-ne">↗</span></ButtonLink>
      </div>

      <section aria-labelledby="service-guide-title" className="mt-12 sm:mt-16">
        <div className="max-w-145">
          <h2 id="service-guide-title" className="font-display text-[28px] leading-tight font-semibold tracking-[-0.035em] sm:text-[34px]">
            ¿Qué necesitas resolver?
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-muted sm:text-[16px]">
            Elige el punto de partida que más se parece a tu negocio.
          </p>
        </div>

        <ul role="list" className="mt-6 grid gap-3 sm:mt-8 sm:gap-4 lg:grid-cols-3">
          {[
            {
              slug: "desarrollo-web",
              icon: "/home/tab-capas.svg",
              title: "Necesitas explicar mejor lo que haces",
              description: "Si a tus clientes les cuesta entender qué ofreces o cómo contactarte, una web clara puede ayudarles a conocer tu negocio y dar el siguiente paso.",
            },
            {
              slug: "software",
              icon: "/home/tab-codigo.svg",
              title: "Tu proceso ya no cabe en una planilla",
              description: "Si el equipo coordina su trabajo entre planillas y mensajes, podemos reunir la información y los pasos importantes en una herramienta hecha para su forma de trabajar.",
            },
            {
              slug: "automatizacion",
              icon: "/home/tab-rayo.svg",
              title: "Repites los mismos pasos entre herramientas",
              description: "Si cada día alguien copia datos, envía avisos o prepara reportes a mano, podemos conectar las herramientas que ya usan y simplificar ese trabajo repetitivo.",
            },
          ].map((item) => {
            const service = serviceList.find(({ slug }) => slug === item.slug);
            if (!service) return null;

            return (
              <li key={item.slug} className="min-w-0">
                <Link href={serviceHref(service)} className={`group flex h-full min-h-56 flex-col rounded-[20px] border border-border bg-white p-5 transition-[border-color,background-color] duration-300 hover:border-iris/35 hover:bg-iris-pale/15 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-iris motion-reduce:transition-none sm:min-h-60 sm:p-6`}>
                  <span className="grid size-11 place-items-center rounded-[13px] bg-iris-pale/70">
                    <Ico src={item.icon} size={23} />
                  </span>
                  <p className="mt-5 text-[12px] font-semibold text-iris">{service.title}</p>
                  <h3 className="mt-2 max-w-[27ch] font-display text-[19px] leading-snug font-semibold tracking-[-0.025em] sm:text-[21px]">
                    {item.title}
                  </h3>
                  <p className="mt-2 max-w-[39ch] text-[14px] leading-relaxed text-muted">{item.description}</p>
                  <span className="mt-auto inline-flex min-h-11 items-end gap-2 pt-4 text-[13px] font-semibold text-iris group-hover:text-graphite">
                    Explorar servicio <span aria-hidden="true" className="kv-arrow kv-arrow-ne">↗</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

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
                <span className="hidden sm:inline">Explorar</span> <span className="kv-arrow kv-arrow-ne">↗</span>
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
        <Link href="/servicios" className={`group inline-flex min-h-10 items-center gap-2 rounded-sm text-[14px] font-semibold text-muted hover:text-iris ${linkFocus}`}>
          <span aria-hidden="true" className="kv-arrow kv-arrow-w">←</span> Todos los servicios
        </Link>
      </nav>

      <div className="mt-5 grid items-center gap-8 lg:mt-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,600px)] lg:gap-[clamp(32px,4vw,64px)]">
        <PageIntro title={service.title} lead={service.intro}>
          <ButtonLink href={contact}>{service.action} <span aria-hidden="true" className="kv-arrow kv-arrow-ne">↗</span></ButtonLink>
        </PageIntro>
        <div aria-hidden="true" className="service-visual-frame relative aspect-3/2 w-full min-w-0">
          <Image src={service.image.src} alt="" fill priority sizes="(min-width: 1024px) 600px, 100vw" className="object-contain" />
        </div>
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

      <section id="ejemplo" aria-labelledby="service-preview-title" className="grid min-w-0 scroll-mt-28 items-center gap-7 border-b border-border py-10 sm:gap-9 sm:py-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-[clamp(36px,5vw,76px)] lg:py-18">
        <div className="min-w-0 lg:col-start-2 lg:row-start-1">
          <h2 id="service-preview-title" className="max-w-[15ch] text-balance font-display text-[clamp(1.8rem,3.2vw,2.75rem)] leading-[1.12] font-semibold tracking-[-0.04em]">{preview.title}</h2>
          <p className="mt-4 max-w-[40ch] text-[15px] leading-relaxed text-muted sm:text-[16px]">{preview.lead}</p>
          <ul role="list" className="mt-6 hidden max-w-75 divide-y divide-border border-y border-border text-[14px] font-medium lg:block">
            {preview.features.map((feature) => <li key={feature} className="py-2.5">{feature}</li>)}
          </ul>
        </div>
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <Demo />
        </div>
      </section>

      <div id="alcance" className="grid scroll-mt-28 gap-10 border-b border-border py-10 sm:py-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-[clamp(40px,6vw,88px)] lg:py-18">
        <section aria-labelledby="service-audience" className="lg:pt-1">
          <p className="text-[13px] font-semibold tracking-[0.08em] text-iris uppercase">Para quién</p>
          <h2 id="service-audience" className="mt-3 max-w-[14ch] text-balance font-display text-[clamp(1.8rem,3.2vw,2.75rem)] leading-[1.1] font-semibold tracking-[-0.04em]">
            Pensado para equipos como el tuyo.
          </h2>
          <ul role="list" className="mt-6 grid gap-5">
            {service.audience.map((item) => (
              <li key={item} className="max-w-[44ch] border-l-2 border-iris-soft pl-4 text-[16px] leading-relaxed text-graphite">{item}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="service-outcomes">
          <h2 id="service-outcomes" className={sectionTitle}>Qué resolvemos</h2>
          <dl className="mt-6 grid overflow-hidden rounded-[20px] border border-border bg-border sm:grid-cols-2 gap-px">
            {service.outcomes.map(([title, description]) => (
              <div key={title} className="bg-surface p-5 sm:p-7">
                <dt className="font-display text-[19px] leading-snug font-semibold tracking-[-0.02em]">{title}</dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-muted">{description}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section id="entregables" aria-labelledby="service-deliverables" className="grid scroll-mt-28 items-start gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-[clamp(40px,6vw,88px)] lg:py-18">
        <div>
          <h2 id="service-deliverables" className={sectionTitle}>Qué entregamos</h2>
          <ol role="list" className="mt-7 grid">
            {service.deliverables.map((item, index) => (
              <li key={item} className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-4 pb-6 last:pb-0">
                {index < service.deliverables.length - 1 && <span aria-hidden="true" className="absolute top-8 bottom-1 left-4 w-px -translate-x-1/2 bg-border" />}
                <span aria-hidden="true" className="relative grid size-8 place-items-center rounded-full border border-iris-soft bg-iris-pale font-display text-[12px] font-semibold text-iris">{index + 1}</span>
                <p className="pt-0.75 text-[16px] leading-relaxed text-graphite">{item}</p>
              </li>
            ))}
          </ol>
        </div>

        <aside aria-labelledby="service-scope" className="rounded-3xl bg-night p-6 text-white sm:p-8">
          <p className="text-[13px] font-semibold tracking-[0.08em] text-iris-soft uppercase">Alcance</p>
          <h3 id="service-scope" className="mt-3 font-display text-[26px] leading-tight font-semibold tracking-[-0.03em]">Qué incluye y qué no.</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-white/70 sm:text-[16px]">{service.scope}</p>
          <Link href={contact} className="mt-7 inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-white px-5 text-[14px] font-semibold text-graphite hover:bg-iris-pale focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris-soft motion-safe:transition-colors motion-safe:duration-250">
            {service.action} <span aria-hidden="true" className="kv-arrow kv-arrow-ne">↗</span>
          </Link>
        </aside>
      </section>

      <nav aria-label="Otros servicios" className="mt-12 flex flex-wrap gap-x-5 gap-y-1 border-t border-border pt-5 sm:mt-16 sm:items-center">
        <p className="text-[14px] font-semibold">Otros servicios</p>
        <ul role="list" className="flex flex-wrap gap-x-5 gap-y-1">
          {related.map((item) => (
            <li key={item.slug}>
              <Link href={serviceHref(item)} className={`group inline-flex min-h-11 items-center gap-2 rounded-sm text-[14px] font-medium text-iris underline-offset-4 hover:underline ${linkFocus}`}>
                {item.title}<span aria-hidden="true" className="kv-arrow kv-arrow-ne">↗</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </PageFrame>
  );
}
