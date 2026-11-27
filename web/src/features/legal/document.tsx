import Link from "next/link";
import type { ReactNode } from "react";
import { PageFrame, PageIntro } from "@/components/ui/page";
import { DocumentIndex } from "./document-index";

export type DocumentSection = { id: string; title: string; content: ReactNode };

export function LegalBullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="ml-5 list-disc space-y-2 marker:text-iris">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

export function LegalDocument({ title, lead, sections, related, note }: {
  title: string;
  lead?: string;
  sections: readonly DocumentSection[];
  related: { href: string; label: string };
  note?: string;
}) {
  return (
    <PageFrame>
      <PageIntro title={title} lead={lead} />

      <div className="mt-10 grid gap-8 sm:mt-14 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start lg:gap-[clamp(44px,6vw,96px)]">
        <DocumentIndex sections={sections.map(({ id, title: heading }) => ({ id, title: heading }))} />

        <article aria-label={title} className="min-w-0 max-w-197.5 border-t border-border">
          {sections.map(({ id, title: heading, content }) => (
            <section key={id} id={id} aria-labelledby={`${id}-titulo`} className="w-full scroll-mt-28 border-b border-border py-7 target:border-iris-soft sm:py-8">
              <h2 id={`${id}-titulo`} className="font-display text-[24px] leading-tight font-semibold tracking-tight sm:text-[28px]">{heading}</h2>
              <div className="mt-3.5 grid max-w-[70ch] gap-3 text-[16px] leading-[1.75] wrap-break-word text-muted [&_a]:text-iris [&_a]:underline-offset-3 [&_a:hover]:text-graphite">
                {content}
              </div>
            </section>
          ))}

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1">
            <Link href={related.href} className="group inline-flex min-h-11 items-center gap-2 rounded-sm text-[14px] font-semibold text-iris underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-iris">
              {related.label} <span aria-hidden="true" className="kv-arrow kv-arrow-ne">↗</span>
            </Link>
            <a href="#indice-del-documento" className="group inline-flex min-h-11 items-center gap-2 rounded-sm text-[14px] font-semibold text-muted underline-offset-4 hover:text-iris hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-iris lg:hidden">
              Volver al índice <span aria-hidden="true" className="kv-arrow kv-arrow-n">↑</span>
            </a>
          </div>
        </article>
      </div>
      {note && <p className="mt-14 text-center text-xs text-muted sm:mt-20">{note}</p>}
    </PageFrame>
  );
}
