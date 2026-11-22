import { PageHeader, Panel } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { listClients } from "@/features/clients/queries";
import { ExceptionForm } from "@/features/projects/project-forms";

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page() {
  await requireAdmin();
  const clients = await listClients("");
  return (
    <main className="max-w-2xl">
      <PageHeader
        crumbs={[{ label: "Proyectos", href: "/admin/proyectos" }, { label: "Por excepción" }]}
        title="Proyecto por excepción"
        description="Para trabajo que no nace de una cotización aceptada. Queda registrado el motivo."
      />
      <Panel title="Datos del proyecto"><ExceptionForm clients={clients.map((c) => ({ id: c.id, name: c.name }))} /></Panel>
    </main>
  );
}
