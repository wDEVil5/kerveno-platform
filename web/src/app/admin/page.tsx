import Link from "next/link";
import { EmptyState, PageHeader, Panel, StatusBadge, btnPrimary, card } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { getOverview } from "@/features/dashboard/queries";

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page() {
  const { displayName } = await requireAdmin();
  const { items, counts } = await getOverview(new Date());

  const stats = [
    { label: "Oportunidades nuevas", value: counts.nuevas, note: "Por revisar", href: "/admin/leads?tab=nuevas" },
    { label: "En seguimiento", value: counts.enCurso, note: "Conversaciones abiertas", href: "/admin/leads?tab=en_curso" },
    { label: "Cotizaciones enviadas", value: counts.cotizacionesEnviadas, note: "Esperando respuesta", href: "/admin/cotizaciones?tab=enviadas" },
    { label: "Proyectos en curso", value: counts.proyectosActivos, note: "Entregas activas", href: "/admin/proyectos?tab=activos" },
  ];

  return (
    <main>
      <PageHeader
        title={`Hola, ${displayName.split(" ")[0]}`}
        description="Aquí tienes el estado del trabajo y los próximos pasos."
        actions={<Link href="/admin/cotizaciones/nueva" className={btnPrimary}>Nueva cotización <span aria-hidden="true" className="ml-1">＋</span></Link>}
      />

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Resumen del negocio">
        {stats.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className={`${card} group block h-full p-4 transition-colors hover:border-accent/40 hover:bg-soft/40 focus-visible:outline-2 focus-visible:outline-accent`}>
              <span className="flex items-start justify-between gap-3">
                <span className="font-display text-3xl font-semibold tabular-nums">{s.value}</span>
                <span aria-hidden="true" className="text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
              </span>
              <span className="mt-2 block text-sm font-medium">{s.label}</span>
              <span className="mt-0.5 block text-xs text-muted">{s.note}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-7 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <section>
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold tracking-tight">Próximos pasos</h2>
              <p className="mt-0.5 text-sm text-muted">Lo más urgente aparece primero.</p>
            </div>
            {items.length > 0 && <span className="text-xs tabular-nums text-muted">{items.length} {items.length === 1 ? "pendiente" : "pendientes"}</span>}
          </div>
          {items.length === 0 ? (
            <EmptyState
              title="Todo al día"
              text="No hay oportunidades sin responder, cotizaciones por vencer ni entregas atrasadas."
            />
          ) : (
            <Panel title="Atención requerida">
              <ul className="-my-1 divide-y divide-border">
                {items.slice(0, 10).map((i) => (
                  <li key={`${i.kind}-${i.id}`}>
                    <Link href={i.href} className="-mx-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-kv-sm px-2 py-3 transition-colors hover:bg-soft/70 focus-visible:outline-2 focus-visible:outline-accent">
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-medium text-accent">{i.kind}</span>
                        <span className="mt-0.5 block truncate text-sm font-medium">{i.title}</span>
                        <span className="mt-0.5 block truncate text-sm text-muted">{i.context}</span>
                      </span>
                      <StatusBadge tone={i.tone}>{i.reason}</StatusBadge>
                    </Link>
                  </li>
                ))}
              </ul>
              {items.length > 10 && <p className="mt-3 text-sm text-muted">Hay {items.length - 10} más. Atiende primero los de mayor prioridad.</p>}
            </Panel>
          )}
        </section>

        <Panel title="Accesos rápidos">
          <ul className="-my-1 divide-y divide-border text-sm">
            <li>
              <Link href="/admin/leads?tab=nuevas" className="flex min-h-13 items-center justify-between gap-3 rounded-kv-sm px-2 font-medium hover:bg-soft/70 focus-visible:outline-2 focus-visible:outline-accent">
                Revisar oportunidades <span aria-hidden="true" className="text-muted">→</span>
              </Link>
            </li>
            <li>
              <Link href="/admin/cotizaciones/nueva" className="flex min-h-13 items-center justify-between gap-3 rounded-kv-sm px-2 font-medium hover:bg-soft/70 focus-visible:outline-2 focus-visible:outline-accent">
                Preparar cotización <span aria-hidden="true" className="text-muted">→</span>
              </Link>
            </li>
            <li>
              <Link href="/admin/proyectos" className="flex min-h-13 items-center justify-between gap-3 rounded-kv-sm px-2 font-medium hover:bg-soft/70 focus-visible:outline-2 focus-visible:outline-accent">
                Ver proyectos activos <span aria-hidden="true" className="text-muted">→</span>
              </Link>
            </li>
            <li>
              <Link href="/admin/portafolio" className="flex min-h-13 items-center justify-between gap-3 rounded-kv-sm px-2 font-medium hover:bg-soft/70 focus-visible:outline-2 focus-visible:outline-accent">
                Gestionar portafolio <span aria-hidden="true" className="text-muted">→</span>
              </Link>
            </li>
          </ul>
        </Panel>
      </div>
    </main>
  );
}
