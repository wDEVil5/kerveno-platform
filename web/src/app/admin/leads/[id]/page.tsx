import Link from "next/link";
import { notFound } from "next/navigation";
import { Facts, PageHeader, Panel, StatusBadge, btn, btnPrimary } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { createClientFromLead } from "@/features/clients/actions";
import { formatDate } from "@/features/leads/format";
import { NextStep, NoteForm } from "@/features/leads/lead-actions";
import { getLead, getLeadQuotes } from "@/features/leads/queries";
import { LEAD_TONE, STATUS_LABEL, type LeadStatus } from "@/features/leads/status";
import { formatMoney } from "@/features/quotes/money";
import { QUOTE_STATUS_LABEL, QUOTE_TONE, type QuoteStatus } from "@/features/quotes/status";
import { ago } from "@/lib/time";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const label = (s: string | null) => (s ? (STATUS_LABEL[s as LeadStatus] ?? s) : "");

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page({ params }: PageProps<"/admin/leads/[id]">) {
  const { userId, displayName } = await requireAdmin();
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const { lead, events, consents } = await getLead(id);
  if (!lead) notFound();
  const quotes = await getLeadQuotes(id);
  const status = lead.status as LeadStatus;
  const marketing = consents.find((c) => c.purpose === "marketing");
  const contact = consents.find((c) => c.purpose === "contacto");

  return (
    <main>
      <PageHeader
        crumbs={[{ label: "Oportunidades", href: "/admin/leads" }, { label: lead.name }]}
        title={<span className="flex flex-wrap items-center gap-3">{lead.name}<StatusBadge tone={LEAD_TONE[status]}>{label(status)}</StatusBadge></span>}
        description={`Recibida ${ago(lead.created_at, new Date())} · ${formatDate(lead.created_at)}`}
        actions={<a href={`mailto:${lead.email}`} className={btn}>Escribir por correo</a>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_19rem] lg:items-start">
        <div className="flex flex-col gap-6">
          <Panel title="Solicitud">
            <Facts items={[
              ["Correo", <a key="e" className="underline" href={`mailto:${lead.email}`}>{lead.email}</a>],
              ["Teléfono", lead.phone],
              ["Empresa", lead.organization_name],
              ["Necesidad", lead.need],
              ["Objetivo", lead.objective],
              ["Plazo orientativo", lead.timeline],
              ["Presupuesto orientativo", lead.budget_range],
              ["Origen", lead.source],
            ]} />
          </Panel>

          <Panel title="Actividad">
            <NoteForm leadId={lead.id} />
            {events.length > 0 && (
              <ol className="mt-5 flex flex-col gap-4 border-t border-border pt-5">
                {events.map((e) => (
                  <li key={e.id} className="text-sm">
                    <p className="text-xs text-muted">{formatDate(e.created_at)} · {e.actor_id === userId ? displayName : "Otro administrador"}</p>
                    {e.type === "status_change" && <p className="mt-0.5 font-medium">{label(e.old_status)} → {label(e.new_status)}</p>}
                    {e.note && <p className="mt-0.5 whitespace-pre-wrap wrap-break-word text-muted">{e.note}</p>}
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-20">
          <Panel title="Siguiente paso"><NextStep leadId={lead.id} current={status} /></Panel>

          <Panel title="Cliente y cotizaciones">
            {lead.client_id ? (
              <div className="flex flex-col gap-3 text-sm">
                <Link href={`/admin/clientes/${lead.client_id}`} className="underline">Ver ficha del cliente</Link>
                {quotes.length > 0 && (
                  <ul className="flex flex-col gap-2">
                    {quotes.map((q) => (
                      <li key={q.id}>
                        <Link href={`/admin/cotizaciones/${q.id}`} className="block rounded-kv-sm border border-border p-2.5 hover:bg-foreground/5">
                          <span className="block truncate font-medium">{q.title}</span>
                          <span className="mt-0.5 flex items-center justify-between gap-2 text-muted">
                            {formatMoney(q.total, q.currency)}
                            <StatusBadge tone={QUOTE_TONE[q.status as QuoteStatus]}>{QUOTE_STATUS_LABEL[q.status as QuoteStatus]}</StatusBadge>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <Link href={`/admin/cotizaciones/nueva?lead=${lead.id}&client=${lead.client_id}`} className={btnPrimary}>Nueva cotización</Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3 text-sm">
                <p className="text-muted">Para cotizar, primero convierte esta oportunidad en cliente. Se copian sus datos.</p>
                <form action={createClientFromLead.bind(null, lead.id, "quote")}>
                  <button className={`${btnPrimary} w-full`}>Crear cliente y cotizar</button>
                </form>
              </div>
            )}
          </Panel>

          <Panel title="Autorizaciones">
            <ul className="flex flex-col gap-1.5 text-sm">
              <li className="flex justify-between gap-2"><span className="text-muted">Contacto</span><span>{contact ? formatDate(contact.consented_at) : "—"}</span></li>
              <li className="flex justify-between gap-2"><span className="text-muted">Novedades</span><span>{marketing ? formatDate(marketing.consented_at) : "No autorizado"}</span></li>
            </ul>
          </Panel>
        </aside>
      </div>
    </main>
  );
}
