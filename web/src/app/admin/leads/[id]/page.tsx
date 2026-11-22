import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/features/auth/session";
import { createClientFromLead } from "@/features/clients/actions";
import { formatDate } from "@/features/leads/format";
import { NoteForm, StatusForm } from "@/features/leads/lead-actions";
import { getLead } from "@/features/leads/queries";
import { STATUS_LABEL, type LeadStatus } from "@/features/leads/status";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PURPOSE: Record<string, string> = { contacto: "Contacto", marketing: "Marketing" };

function Row({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="grid gap-1 py-2 sm:grid-cols-[11rem_1fr]">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="whitespace-pre-wrap break-words">{value || "—"}</dd>
    </div>
  );
}

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page({ params }: PageProps<"/admin/leads/[id]">) {
  const { userId, displayName } = await requireAdmin();
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const { lead, events, consents } = await getLead(id);
  if (!lead) notFound();
  const status = lead.status as LeadStatus;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/admin" className="text-sm underline">← Oportunidades</Link>
      <div className="mt-3 flex flex-wrap items-baseline gap-3">
        <h1 className="font-display text-3xl font-bold">{lead.name}</h1>
        <span className="rounded-full border border-border px-3 py-0.5 text-sm">{STATUS_LABEL[status] ?? status}</span>
      </div>
      <p className="mt-1 text-sm text-muted">Recibido el {formatDate(lead.created_at)}</p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <section aria-labelledby="datos">
          <h2 id="datos" className="font-display text-xl font-bold">Solicitud</h2>
          <dl className="mt-2 divide-y divide-border">
            <Row label="Correo" value={lead.email} />
            <Row label="Teléfono" value={lead.phone} />
            <Row label="Empresa" value={lead.organization_name} />
            <Row label="Necesidad" value={lead.need} />
            <Row label="Objetivo" value={lead.objective} />
            <Row label="Plazo orientativo" value={lead.timeline} />
            <Row label="Presupuesto orientativo" value={lead.budget_range} />
            <Row label="Origen" value={lead.source} />
          </dl>

          <h2 className="mt-8 font-display text-xl font-bold">Consentimientos</h2>
          <ul className="mt-2 text-sm">
            {consents.map((c) => (
              <li key={c.purpose} className="py-1">
                {PURPOSE[c.purpose] ?? c.purpose} · {formatDate(c.consented_at)} · versión {c.version}
              </li>
            ))}
            {!consents.some((c) => c.purpose === "marketing") && (
              <li className="py-1 text-muted">Marketing: no autorizado</li>
            )}
          </ul>

          <h2 className="mt-8 font-display text-xl font-bold">Historial</h2>
          {events.length === 0 ? (
            <p className="mt-2 text-sm text-muted">Sin actividad todavía.</p>
          ) : (
            <ol className="mt-2 flex flex-col gap-3">
              {events.map((e) => (
                <li key={e.id} className="rounded-kv-sm border border-border p-3 text-sm">
                  <p className="text-muted">
                    {formatDate(e.created_at)} · {e.actor_id === userId ? displayName : "Otro administrador"}
                  </p>
                  {e.type === "status_change" && (
                    <p className="mt-1 font-medium">
                      {STATUS_LABEL[e.old_status as LeadStatus] ?? e.old_status} → {STATUS_LABEL[e.new_status as LeadStatus] ?? e.new_status}
                    </p>
                  )}
                  {e.note && <p className="mt-1 whitespace-pre-wrap break-words">{e.note}</p>}
                </li>
              ))}
            </ol>
          )}
        </section>

        <aside className="flex flex-col gap-8">
          <section aria-labelledby="com" className="flex flex-col gap-3">
            <h2 id="com" className="text-sm font-medium">Cliente y cotización</h2>
            {lead.client_id ? (
              <div className="flex flex-wrap gap-3 text-sm">
                <Link href={`/admin/clientes/${lead.client_id}`} className="underline">Ver cliente</Link>
                <Link href={`/admin/cotizaciones/nueva?lead=${lead.id}&client=${lead.client_id}`} className="underline">Nueva cotización</Link>
              </div>
            ) : (
              <form action={createClientFromLead.bind(null, lead.id, "client")}>
                <button className="rounded-kv-sm border border-border px-4 py-2 text-sm font-medium">Crear cliente desde esta oportunidad</button>
              </form>
            )}
          </section>
          <StatusForm leadId={lead.id} current={status} />
          <NoteForm leadId={lead.id} />
        </aside>
      </div>
    </main>
  );
}
