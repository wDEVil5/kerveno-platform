import Link from "next/link";
import type { ReactNode } from "react";

export function PageFrame({ children }: { children: ReactNode }) {
  return (
    <main className="relative isolate bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[min(720px,100%)]"
        style={{
          background: "radial-gradient(ellipse 64% 70% at 18% 8%, rgb(93 75 224 / 7%), transparent 100%)",
          maskImage: "linear-gradient(transparent, #000 140px)",
        }}
      />
      <div className="mx-auto max-w-[1316px] px-6 pt-12 pb-20 sm:px-10 sm:pt-16 sm:pb-24 lg:px-12 lg:pt-[84px] lg:pb-28">
        {children}
      </div>
    </main>
  );
}

export function PageIntro({ id, title, lead, children }: { id?: string; title: string; lead?: string; children?: ReactNode }) {
  return (
    <header className="min-w-0">
      <h1 id={id} className="max-w-[800px] text-balance font-display text-[clamp(2.4rem,5.25vw,4.75rem)] leading-[1.05] font-semibold tracking-[-0.05em]">
        {title}
      </h1>
      {lead && <p className="mt-5 max-w-[60ch] text-pretty text-[17px] leading-relaxed text-muted sm:text-[19px]">{lead}</p>}
      {children && <div className="mt-7 flex flex-wrap gap-3 sm:mt-8">{children}</div>}
    </header>
  );
}

export function ButtonLink({ href, children, secondary = false }: { href: string; children: ReactNode; secondary?: boolean }) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border px-5 py-2.5 text-[14px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris motion-safe:transition-colors motion-safe:duration-250 ${
        secondary ? "border-border bg-surface text-foreground hover:bg-soft" : "border-transparent bg-action text-white hover:bg-graphite/90"
      }`}
    >
      {children}
    </Link>
  );
}
