import Link from "next/link";
import { requireAdmin } from "@/features/auth/session";
import { listClients } from "@/features/clients/queries";
import { ExceptionForm } from "@/features/projects/project-forms";

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page() {
  await requireAdmin();
  const clients = await listClients("");
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/admin/proyectos" className="text-sm underline">← Proyectos</Link>
      <h1 className="mt-3 mb-8 font-display text-3xl font-bold">Proyecto por excepción</h1>
      <ExceptionForm clients={clients.map((c) => ({ id: c.id, name: c.name }))} />
    </main>
  );
}
