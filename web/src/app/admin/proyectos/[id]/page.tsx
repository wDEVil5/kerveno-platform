import Link from "next/link";
import { notFound } from "next/navigation";
import { Facts, PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { formatDate, formatDay } from "@/features/leads/format";
import { ProjectEditForm, ProjectNextStep, ProjectNoteForm } from "@/features/projects/project-forms";
import { getProject } from "@/features/projects/queries";
import { Stepper } from "@/features/projects/stepper";
import { PROJECT_STATUS_LABEL, PROJECT_TONE, type ProjectStatus } from "@/features/projects/status";
import { daysUntil } from "@/lib/time";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const label = (s: string | null) => (s ? (PROJECT_STATUS_LABEL[s as ProjectStatus] ?? s) : "");

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page({ params }: PageProps<"/admin/proyectos/[id]">) {
  const { userId, displayName } = await requireAdmin();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const data = await getProject(id);
  if (!data) notFound();

  const { project: p, events } = data;
  const status = p.status as ProjectStatus;
  const client = Array.isArray(p.clients) ? p.clients[0] : p.clients;
  const quote = Array.isArray(p.quotes) ? p.quotes[0] : p.quotes;
  const closed = status === "cerrado" || status === "cancelado";
  const done = closed || status === "entregado";
  const d = p.due_at && !done ? daysUntil(p.due_at, new Date()) : null;

  return (
    <main>
      <PageHeader
        crumbs={[{ label: "Proyectos", href: "/admin/proyectos" }, { label: p.name }]}
        title={<span className="flex flex-wrap items-center gap-3">{p.name}<StatusBadge tone={PROJECT_TONE[status]}>{label(status)}</StatusBadge></span>}
        description={<>{client ? <Link href={`/admin/clientes/${client.id}`} className="underline">{client.name}</Link> : "—"}</>}
      />

      {(status === "bloqueado" || status === "cancelado") ? null : (
        <div className="mb-6 rounded-kv-md border border-border bg-surface px-4 pb-4 pt-5"><Stepper status={status} /></div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_19rem] lg:items-start">
        <div className="flex flex-col gap-6">
          <Panel title="Resumen">
            <Facts items={[
              ["Origen", quote
                ? <Link key="q" href={`/admin/cotizaciones/${quote.id}`} className="underline">Cotización «{quote.title}» (rev. {quote.revision})</Link>
                : `Excepción: ${p.exception_reason ?? "—"}`],
              ["Inicio", p.started_at ? formatDate(p.started_at) : null],
              ["Entrega estimada", p.due_at ? (
                <span key="d" className="flex flex-wrap items-center gap-3">{formatDay(p.due_at)}
                  {d !== null && d < 0 && <StatusBadge tone="danger">Atrasado {-d} {-d === 1 ? "día" : "días"}</StatusBadge>}
                  {d !== null && d >= 0 && d <= 7 && <StatusBadge tone="warning">{d === 0 ? "Hoy" : `En ${d} ${d === 1 ? "día" : "días"}`}</StatusBadge>}
                </span>) : null],
              ["Entregado", p.completed_at ? formatDate(p.completed_at) : null],
              ["Creado", formatDate(p.created_at)],
            ]} />
            <p className="mt-4 border-t border-border pt-3 text-xs text-muted">El avance es interno: no se muestra públicamente sin autorización del cliente.</p>
          </Panel>

          <Panel title="Seguimiento">
            <ProjectNoteForm projectId={p.id} />
            <ol className="mt-5 flex flex-col gap-4 border-t border-border pt-5">
              {events.map((e) => (
                <li key={e.id} className="text-sm">
                  <p className="text-xs text-muted">{formatDate(e.created_at)} · {e.actor_id === userId ? displayName : "Otro administrador"}</p>
                  {e.event_type === "status_change" && (
                    <p className="mt-0.5 font-medium">{e.old_status ? `${label(e.old_status)} → ` : "Estado inicial: "}{label(e.new_status)}</p>
                  )}
                  {e.note && <p className="mt-0.5 whitespace-pre-wrap wrap-break-word text-muted">{e.note}</p>}
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-20">
          <Panel title="Siguiente paso"><ProjectNextStep projectId={p.id} current={status} /></Panel>
          {!closed && (
            <Panel title="Editar datos"><ProjectEditForm projectId={p.id} name={p.name} dueAt={p.due_at ?? ""} /></Panel>
          )}
        </aside>
      </div>
    </main>
  );
}
