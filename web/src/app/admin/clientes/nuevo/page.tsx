import { PageHeader, Panel } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { ClientForm } from "@/features/clients/client-form";

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page() {
  await requireAdmin();
  return (
    <main className="max-w-2xl">
      <PageHeader crumbs={[{ label: "Clientes", href: "/admin/clientes" }, { label: "Nuevo" }]} title="Nuevo cliente" />
      <Panel title="Datos del cliente"><ClientForm /></Panel>
    </main>
  );
}
