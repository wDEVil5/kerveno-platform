"use client";

import { useEffect, useState } from "react";

type SectionLink = { id: string; title: string };

export function DocumentIndex({ sections }: { sections: readonly SectionLink[] }) {
  const [current, setCurrent] = useState(sections[0]?.id);

  useEffect(() => {
    const items = sections.map(({ id }) => document.getElementById(id));
    let frame = 0;

    function update() {
      frame = 0;
      const section = items.findLast((item) => item && item.getBoundingClientRect().top <= 150);
      setCurrent(section?.id ?? sections[0]?.id);
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
    };
  }, [sections]);

  const list = (
    <ol role="list" className="grid gap-1">
      {sections.map(({ id, title }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={current === id ? "location" : undefined}
            className="flex min-h-11 items-center rounded-lg px-3 py-2.5 text-[14px] leading-snug text-muted hover:bg-iris-pale/45 hover:text-iris focus-visible:outline-2 focus-visible:outline-iris aria-[current=location]:bg-iris-pale/70 aria-[current=location]:font-semibold aria-[current=location]:text-iris"
          >
            {title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div id="indice-del-documento" className="scroll-mt-28 lg:sticky lg:top-28">
      <nav aria-label="En esta página" className="hidden rounded-[18px] border border-border bg-surface p-3 lg:block">
        <p className="px-3 pt-2 pb-3 text-[14px] font-semibold">En esta página</p>
        {list}
      </nav>
      <details className="group rounded-2xl border border-border bg-surface lg:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-[14px] font-semibold focus-visible:outline-2 focus-visible:outline-iris [&::-webkit-details-marker]:hidden">
          En esta página <span aria-hidden="true" className="text-lg leading-none text-iris group-open:rotate-45 motion-safe:transition-transform">+</span>
        </summary>
        <nav aria-label="En esta página" className="border-t border-border p-2">{list}</nav>
      </details>
    </div>
  );
}
