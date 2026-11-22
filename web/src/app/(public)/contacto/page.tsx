import type { Metadata } from "next";
import { LeadForm } from "@/features/leads/lead-form";

export const metadata: Metadata = { title: "Cuéntanos tu proyecto · Kerveno" };

export default function Page() {
  return (
    <main className="relative mx-auto max-w-2xl px-4 py-16">
      <h1 className="font-display text-4xl font-bold">Cuéntanos tu proyecto</h1>
      <p className="mt-3 mb-10 text-muted">
        Completa lo que sepas hoy. Revisaremos la información y responderemos por el canal que indiques.
      </p>
      <LeadForm />
    </main>
  );
}
