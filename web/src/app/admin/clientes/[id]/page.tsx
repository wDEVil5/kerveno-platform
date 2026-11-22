import Link from "next/link";
import { notFound } from "next/navigation";
import { Facts, PageHeader, Panel, StatusBadge, btnPrimary } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { getClient } from "@/features/clients/queries";
import { formatDate } from "@/features/leads/format";
import { LEAD_TONE, STATUS_LABEL, type LeadStatus } from "@/features/leads/status";
import { listClientProjects } from "@/features/projects/queries";
import { PROJECT_STATUS_LABEL, PROJECT_TONE, type ProjectStatus } from "@/features/projects/status";
import { formatMoney } from "@/features/quotes/money";
import { QUOTE_STATUS_LABEL, QUOTE_TONE, type QuoteStatus } from "@/features/quotes/status";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

function Row({ href, title, meta, badge }: { href: string; title: string; meta?: string; badge: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="-mx-2 flex items-center justify-between gap-3 rounded-kv-sm px-2 py-2.5 text-sm hover:bg-foreground/5">
        <span className="min-w-0">
          <span className="block truncate font-medium">{title}</span>
          {meta && <span className="block truncate text-muted">{meta}</span>}
        </span>
        {badge}
      </Link>
    </li>
  );
}

export default async function Page({ params }: PageProps<"/admin/clientes/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const data = await getClient(id);
  if (!data) notFound();
  const { client: c, quotes, leads } = data;
  const projects = await listClientProjects(c.id);

  return (
    <main>
      <PageHeader
        crumbs={[{ label: "Clientes", href: "/admin/clientes" }, { label: c.name }]}
        title={c.name}
        description={`Cliente desde el ${formatDate(c.created_at)}`}
        actions={<Link href={`/admin/cotizaciones/nueva?client=${c.id}`} className={btnPrimary}>Nueva cotización</Link>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_19rem] lg:items-start">
        <div className="flex flex-col gap-6">
          <Panel title="Cotizaciones">
            {quotes.length === 0 ? <p className="text-sm text-muted">Sin cotizaciones todavía.</p> : (
              <ul className="-my-1 divide-y divide-border">
                {quotes.map((q) => (
                  <Row key={q.id} href={`/admin/cotizaciones/${q.id}`} title={q.title}
                    meta={`${formatMoney(q.total, q.currency)}${q.revision > 1 ? ` · rev. ${q.revision}` : ""}`}
                    badge={<StatusBadge tone={QUOTE_TONE[q.status as QuoteStatus]}>{QUOTE_STATUS_LABEL[q.status as QuoteStatus]}</StatusBadge>} />
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Proyectos">
            {projects.length === 0 ? <p className="text-sm text-muted">Sin proyectos todavía.</p> : (
              <ul className="-my-1 divide-y divide-border">
                {projects.map((p) => (
                  <Row key={p.id} href={`/admin/proyectos/${p.id}`} title={p.name}
                    badge={<StatusBadge tone={PROJECT_TONE[p.status as ProjectStatus]}>{PROJECT_STATUS_LABEL[p.status as ProjectStatus]}</StatusBadge>} />
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Oportunidades de origen">
            {leads.length === 0 ? <p className="text-sm text-muted">Sin oportunidades vinculadas.</p> : (
              <ul className="-my-1 divide-y divide-border">
                {leads.map((l) => (
                  <Row key={l.id} href={`/admin/leads/${l.id}`} title={l.name} meta={formatDate(l.created_at)}
                    badge={<StatusBadge tone={LEAD_TONE[l.status as LeadStatus]}>{STATUS_LABEL[l.status as LeadStatus]}</StatusBadge>} />
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <aside className="lg:sticky lg:top-20">
          <Panel title="Contacto">
            <Facts items={[
              ["Empresa", c.company_name],
              ["Contacto", c.main_contact],
              ["Correo", c.email ? <a key="e" href={`mailto:${c.email}`} className="underline">{c.email}</a> : null],
              ["Teléfono", c.phone],
            ]} />
          </Panel>
        </aside>
      </div>
    </main>
  );
}
