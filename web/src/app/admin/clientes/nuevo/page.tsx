import Link from "next/link";
import { requireAdmin } from "@/features/auth/session";
import { ClientForm } from "@/features/clients/client-form";

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page() {
  await requireAdmin();
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/admin/clientes" className="text-sm underline">← Clientes</Link>
      <h1 className="mt-3 mb-8 font-display text-3xl font-bold">Nuevo cliente</h1>
      <ClientForm />
    </main>
  );
}
