import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, PageIntro } from "@/components/ui/page";

export const metadata: Metadata = {
  title: "Servicios",
  description: "Desarrollo web, automatización de procesos y software a medida.",
};

const SERVICES = [
  { href: "/servicios/desarrollo-web", title: "Desarrollo web", text: "Para negocios que necesitan explicar mejor lo que hacen, recibir consultas ordenadas o renovar un sitio que ya no los representa." },
  { href: "/servicios/automatizacion", title: "Automatización", text: "Para equipos que pierden tiempo copiando datos, enviando avisos o armando reportes a mano." },
  { href: "/servicios/software", title: "Software a medida", text: "Para procesos que ninguna herramienta existente resuelve bien y que ya no caben en una planilla." },
];

export default function Page() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-16">
      <PageIntro title="Servicios" lead="Trabajamos en tres frentes. Si no estás seguro de cuál necesitas, empieza por contarnos el problema." />
      <ul className="flex flex-col gap-4">
        {SERVICES.map((s) => (
          <li key={s.href} className="rounded-kv-md border border-border bg-surface p-6">
            <h2 className="font-display text-2xl font-bold">{s.title}</h2>
            <p className="mt-2 text-muted">{s.text}</p>
            <Link href={s.href} className="mt-3 inline-block text-sm underline">Ver detalle</Link>
          </li>
        ))}
      </ul>
      <div className="mt-10"><ButtonLink href="/contacto">Solicitar diagnóstico</ButtonLink></div>
    </main>
  );
}
