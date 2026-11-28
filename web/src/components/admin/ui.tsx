import Link from "next/link";

// ───────── estilos compartidos (una sola fuente para todo el panel) ─────────
export const field =
  "min-h-11 w-full rounded-kv-sm border border-border bg-surface px-3 py-2 text-base text-foreground md:min-h-0 md:text-sm placeholder:text-muted focus-visible:border-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent";
export const btn =
  "inline-flex min-h-11 items-center justify-center rounded-kv-sm border border-border px-3.5 py-2 text-sm md:min-h-0 font-medium hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50";
export const btnPrimary =
  "inline-flex min-h-11 items-center justify-center rounded-kv-sm bg-action px-3.5 py-2 text-sm md:min-h-0 font-medium text-surface hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50";
export const card = "rounded-kv-md border border-border bg-surface";
export const th = "px-4 py-2.5 text-xs font-medium text-muted";
export const td = "px-4 py-3";

export function AdminLoading() {
  return (
    <div role="status" aria-busy="true" aria-label="Cargando el panel" className="mx-auto w-full max-w-6xl px-4 py-8 lg:px-8">
      <span className="sr-only">Cargando el panel…</span>
      <div className="motion-safe:animate-pulse">
        <div className="h-7 w-44 rounded-kv-sm bg-soft" />
        <div className="mt-2 h-4 w-72 max-w-full rounded-kv-sm bg-soft" />
        <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => <div key={item} className={`${card} h-25 bg-soft/40`} />)}
        </div>
        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <div className={`${card} h-75 bg-soft/40`} />
          <div className={`${card} h-56 bg-soft/40`} />
        </div>
      </div>
    </div>
  );
}

// ───────── estado: punto + texto (nunca solo color) ─────────
export type Tone = "neutral" | "info" | "success" | "warning" | "danger";
const TONE: Record<Tone, { text: string; dot: string }> = {
  neutral: { text: "text-muted", dot: "bg-muted" },
  info: { text: "text-accent", dot: "bg-accent" },
  success: { text: "text-success", dot: "bg-success" },
  warning: { text: "text-warning", dot: "bg-warning" },
  danger: { text: "text-danger", dot: "bg-danger" },
};

export function StatusBadge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  const t = TONE[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium ${t.text}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-full ${t.dot}`} />
      {children}
    </span>
  );
}

// ───────── cabecera de página: migas, título, acciones ─────────
export function PageHeader({
  crumbs, title, description, actions,
}: {
  crumbs?: { label: string; href?: string }[];
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="mb-6">
      {crumbs && (
        <nav aria-label="Ruta" className="mb-2 text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-1.5">
                {i > 0 && <span aria-hidden="true">/</span>}
                {c.href ? <Link href={c.href} className="hover:text-foreground hover:underline">{c.label}</Link> : <span>{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-semibold tracking-tight">{title}</h1>
          {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}

// ───────── pestañas de filtro con contador (enlaces: el filtro vive en la URL) ─────────
export function Tabs({ label, items }: { label: string; items: { label: string; href: string; count?: number; active: boolean }[] }) {
  return (
    <nav aria-label={label} className="-mb-px flex gap-5 overflow-x-auto border-b border-border">
      {items.map((t) => (
        <Link
          key={t.label}
          href={t.href}
          aria-current={t.active ? "page" : undefined}
          className={`flex items-center gap-1.5 whitespace-nowrap border-b-2 pb-2.5 text-sm ${
            t.active ? "border-foreground font-medium text-foreground" : "border-transparent text-muted hover:text-foreground"
          }`}
        >
          {t.label}
          {t.count !== undefined && <span className="text-xs tabular-nums text-muted">{t.count}</span>}
        </Link>
      ))}
    </nav>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div role="status" className={`${card} px-6 py-12 text-center`}>
      <p className="font-medium">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Panel({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className={card} aria-label={title}>
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <h2 className="text-sm font-medium">{title}</h2>
        {action}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

// Lista de datos clave: etiqueta tenue a la izquierda, valor a la derecha
export function Facts({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="divide-y divide-border text-sm">
      {items.map(([k, v]) => (
        <div key={k} className="grid gap-1 py-2.5 first:pt-0 last:pb-0 sm:grid-cols-[9.5rem_1fr]">
          <dt className="text-muted">{k}</dt>
          <dd className="min-w-0 whitespace-pre-wrap wrap-break-word">{v || <span className="text-muted">—</span>}</dd>
        </div>
      ))}
    </dl>
  );
}
