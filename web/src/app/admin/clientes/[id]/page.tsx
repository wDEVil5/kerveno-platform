import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/features/auth/session";
import { getClient } from "@/features/clients/queries";
import { formatDate } from "@/features/leads/format";
import { listClientProjects } from "@/features/projects/queries";
import { PROJECT_STATUS_LABEL, type ProjectStatus } from "@/features/projects/status";
import { STATUS_LABEL, type LeadStatus } from "@/features/leads/status";
import { formatMoney } from "@/features/quotes/money";
import { QUOTE_STATUS_LABEL, type QuoteStatus } from "@/features/quotes/status";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page({ params }: PageProps<"/admin/clientes/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const data = await getClient(id);
  if (!data) notFound();
  const { client: c, quotes, leads } = data;
  const projects = await listClientProjects(c.id);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <Link href="/admin/clientes" className="text-sm underline">← Clientes</Link>
      <h1 className="mt-3 font-display text-3xl font-bold">{c.name}</h1>
      <p className="mt-1 text-sm text-muted">Cliente desde el {formatDate(c.created_at)}</p>

      <dl className="mt-6 divide-y divide-border text-sm">
        {([["Empresa", c.company_name], ["Contacto principal", c.main_contact], ["Correo", c.email], ["Teléfono", c.phone]] as const).map(([k, v]) => (
          <div key={k} className="grid gap-1 py-2 sm:grid-cols-[11rem_1fr]"><dt className="text-muted">{k}</dt><dd>{v || "—"}</dd></div>
        ))}
      </dl>

      <section className="mt-10" aria-labelledby="cot">
        <div className="flex items-center justify-between gap-3">
          <h2 id="cot" className="font-display text-xl font-bold">Cotizaciones</h2>
          <Link href={`/admin/cotizaciones/nueva?client=${c.id}`} className="rounded-kv-sm bg-action px-4 py-2 text-sm font-medium text-surface">Nueva cotización</Link>
        </div>
        {quotes.length === 0 ? <p className="mt-2 text-sm text-muted">Sin cotizaciones todavía.</p> : (
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            {quotes.map((q) => (
              <li key={q.id} className="rounded-kv-sm border border-border p-3">
                <Link href={`/admin/cotizaciones/${q.id}`} className="font-medium underline">{q.title}</Link>
                <span className="text-muted"> · Rev. {q.revision} · {QUOTE_STATUS_LABEL[q.status as QuoteStatus]} · {formatMoney(q.total, q.currency)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10" aria-labelledby="proy">
        <h2 id="proy" className="font-display text-xl font-bold">Proyectos</h2>
        {projects.length === 0 ? <p className="mt-2 text-sm text-muted">Sin proyectos todavía.</p> : (
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            {projects.map((p) => (
              <li key={p.id} className="rounded-kv-sm border border-border p-3">
                <Link href={`/admin/proyectos/${p.id}`} className="font-medium underline">{p.name}</Link>
                <span className="text-muted"> · {PROJECT_STATUS_LABEL[p.status as ProjectStatus]}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10" aria-labelledby="ops">
        <h2 id="ops" className="font-display text-xl font-bold">Oportunidades</h2>
        {leads.length === 0 ? <p className="mt-2 text-sm text-muted">Sin oportunidades vinculadas.</p> : (
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            {leads.map((l) => (
              <li key={l.id} className="rounded-kv-sm border border-border p-3">
                <Link href={`/admin/leads/${l.id}`} className="font-medium underline">{l.name}</Link>
                <span className="text-muted"> · {STATUS_LABEL[l.status as LeadStatus]} · {formatDate(l.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
