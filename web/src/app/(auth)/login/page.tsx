import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = { title: "Acceso · Kerveno", robots: { index: false } };

export default function Page() {
  return (
    <main className="mx-auto max-w-sm px-4 py-24">
      <h1 className="font-display text-3xl font-bold">Acceso al panel</h1>
      <p className="mt-2 mb-8 text-muted">Solo para el equipo de Kerveno.</p>
      <LoginForm />
    </main>
  );
}
