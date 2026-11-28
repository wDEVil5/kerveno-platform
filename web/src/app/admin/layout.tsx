import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminLoading } from "@/components/admin/ui";
import { AdminShell } from "@/components/layout/admin-shell";

// Panel autenticado: cada ruta lee la sesión, así que no puede ser una navegación instantánea.
export const instant = false;

export const metadata: Metadata = { title: "Panel", robots: { index: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
