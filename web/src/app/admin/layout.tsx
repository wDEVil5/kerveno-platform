import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/components/layout/admin-shell";

// Panel autenticado: cada ruta lee la sesión, así que no puede ser una navegación instantánea.
export const instant = false;

export const metadata: Metadata = { title: "Panel · Kerveno", robots: { index: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<p className="p-8 text-muted">Cargando…</p>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
