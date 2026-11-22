import Link from "next/link";
import { EmptyState, PageHeader, Panel, StatusBadge, btn, card } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { getOverview } from "@/features/dashboard/queries";

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page() {
  const { displayName } = await requireAdmin();
  const { items, counts } = await getOverview(new Date());

  const stats = [
    { label: "Oportunidades nuevas", value: counts.nuevas, href: "/admin/leads?tab=nuevas" },
    { label: "En seguimiento", value: counts.enCurso, href: "/admin/leads?tab=en_curso" },
    { label: "Cotizaciones enviadas", value: counts.cotizacionesEnviadas, href: "/admin/cotizaciones?tab=enviadas" },
    { label: "Proyectos en curso", value: counts.proyectosActivos, href: "/admin/proyectos?tab=activos" },
  ];

  return (
    <main>
      <PageHeader title="Inicio" description={`Esto es lo que pide tu atención, ${displayName.split(" ")[0]}.`} />

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Resumen">
        {stats.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className={`${card} block p-4 hover:border-foreground/40 focus-visible:outline-2 focus-visible:outline-accent`}>
              <span className="block font-display text-3xl font-semibold tabular-nums">{s.value}</span>
              <span className="mt-1 block text-sm text-muted">{s.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8">
        {items.length === 0 ? (
          <EmptyState
            title="Todo al día"
            text="No hay oportunidades sin responder, cotizaciones por vencer ni entregas atrasadas."
            action={<Link href="/admin/cotizaciones/nueva" className={btn}>Crear una cotización</Link>}
          />
        ) : (
          <Panel title={`Necesita atención · ${items.length}`}>
            <ul className="-my-1 divide-y divide-border">
              {items.slice(0, 10).map((i) => (
                <li key={`${i.kind}-${i.id}`}>
                  <Link href={i.href} className="-mx-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-kv-sm px-2 py-3 hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-accent">
                    <span className="min-w-0">
                      <span className="block text-xs text-muted">{i.kind}</span>
                      <span className="block truncate text-sm font-medium">{i.title}</span>
                      <span className="block truncate text-sm text-muted">{i.context}</span>
                    </span>
                    <StatusBadge tone={i.tone}>{i.reason}</StatusBadge>
                  </Link>
                </li>
              ))}
            </ul>
            {items.length > 10 && <p className="mt-3 text-sm text-muted">y {items.length - 10} más. Resuelve las primeras y vuelve a mirar.</p>}
          </Panel>
        )}
      </div>
    </main>
  );
}
