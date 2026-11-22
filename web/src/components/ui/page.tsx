import Link from "next/link";

export function PageIntro({ title, lead }: { title: string; lead?: string }) {
  return (
    <header className="mb-10">
      <h1 className="font-display text-4xl font-bold sm:text-5xl">{title}</h1>
      {lead && <p className="mt-4 max-w-2xl text-lg text-muted">{lead}</p>}
    </header>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      <div className="mt-3 flex flex-col gap-3 leading-relaxed">{children}</div>
    </section>
  );
}

export function ButtonLink({ href, children, secondary }: { href: string; children: React.ReactNode; secondary?: boolean }) {
  return (
    <Link
      href={href}
      className={`inline-block rounded-kv-sm px-5 py-2.5 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        secondary ? "border border-border" : "bg-action text-surface"
      }`}
    >
      {children}
    </Link>
  );
}

export function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="ml-5 list-disc space-y-1.5">
      {items.map((i) => <li key={i}>{i}</li>)}
    </ul>
  );
}
