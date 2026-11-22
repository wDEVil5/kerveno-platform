import Link from "next/link";
import { requireAdmin } from "@/features/auth/session";
import { signOut } from "@/features/auth/actions";

const nav = [
  ["/admin", "Oportunidades"],
  ["/admin/cotizaciones", "Cotizaciones"],
  ["/admin/clientes", "Clientes"],
  ["/admin/proyectos", "Proyectos"],
] as const;

export async function AdminShell({ children }: { children: React.ReactNode }) {
  const { displayName } = await requireAdmin();
  return (
    <>
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <nav className="flex gap-5 text-sm font-medium">
            {nav.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
          </nav>
          <form action={signOut} className="flex items-center gap-3 text-sm">
            <span className="text-muted">{displayName}</span>
            <button type="submit" className="underline">Cerrar sesión</button>
          </form>
        </div>
      </header>
      {children}
    </>
  );
}
