import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/features/auth/session";
import { formatDate, formatDay } from "@/features/leads/format";
import { ProjectEditForm, ProjectNoteForm, ProjectStatusForm } from "@/features/projects/project-forms";
import { getProject } from "@/features/projects/queries";
import { PROJECT_STATUS_LABEL, type ProjectStatus } from "@/features/projects/status";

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

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/admin/proyectos" className="text-sm underline">← Proyectos</Link>
      <div className="mt-3 flex flex-wrap items-baseline gap-3">
        <h1 className="font-display text-3xl font-bold">{p.name}</h1>
        <span className="rounded-full border border-border px-3 py-0.5 text-sm">{label(status)}</span>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <section aria-labelledby="datos">
          <h2 id="datos" className="font-display text-xl font-bold">Resumen</h2>
          <dl className="mt-2 divide-y divide-border text-sm">
            {([
              ["Cliente", client ? <Link key="c" href={`/admin/clientes/${client.id}`} className="underline">{client.name}</Link> : "—"],
              ["Origen", quote
                ? <Link key="q" href={`/admin/cotizaciones/${quote.id}`} className="underline">Cotización «{quote.title}» (rev. {quote.revision})</Link>
                : `Excepción: ${p.exception_reason ?? "—"}`],
              ["Creado", formatDate(p.created_at)],
              ["Inicio", p.started_at ? formatDate(p.started_at) : "—"],
              ["Entrega estimada", p.due_at ? formatDay(p.due_at) : "—"],
              ["Entregado", p.completed_at ? formatDate(p.completed_at) : "—"],
            ] as const).map(([k, v]) => (
              <div key={k} className="grid gap-1 py-2 sm:grid-cols-[11rem_1fr]"><dt className="text-muted">{k}</dt><dd className="whitespace-pre-wrap break-words">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-muted">El avance es interno: no se muestra públicamente sin autorización del cliente.</p>

          <h2 className="mt-8 font-display text-xl font-bold">Historial</h2>
          <ol className="mt-2 flex flex-col gap-3">
            {events.map((e) => (
              <li key={e.id} className="rounded-kv-sm border border-border p-3 text-sm">
                <p className="text-muted">{formatDate(e.created_at)} · {e.actor_id === userId ? displayName : "Otro administrador"}</p>
                {e.event_type === "status_change" && (
                  <p className="mt-1 font-medium">{e.old_status ? `${label(e.old_status)} → ` : "Estado inicial: "}{label(e.new_status)}</p>
                )}
                {e.note && <p className="mt-1 whitespace-pre-wrap break-words">{e.note}</p>}
              </li>
            ))}
          </ol>
        </section>

        <aside className="flex flex-col gap-8">
          <ProjectStatusForm projectId={p.id} current={status} />
          <ProjectNoteForm projectId={p.id} />
          {!closed && <ProjectEditForm projectId={p.id} name={p.name} dueAt={p.due_at ?? ""} />}
        </aside>
      </div>
    </main>
  );
}
