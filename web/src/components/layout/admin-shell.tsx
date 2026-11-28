import Image from "next/image";
import Link from "next/link";
import { AdminNav, type NavItem } from "@/components/admin/nav";
import { signOut } from "@/features/auth/actions";
import { requireAdmin } from "@/features/auth/session";
import { createClient } from "@/lib/supabase/server";

export async function AdminShell({ children }: { children: React.ReactNode }) {
  const { displayName } = await requireAdmin();
  const { count } = await (await createClient())
    .from("leads").select("id", { count: "exact", head: true }).eq("status", "nuevo");

  const items: NavItem[] = [
    { href: "/admin", label: "Inicio" },
    { href: "/admin/leads", label: "Oportunidades", badge: count ?? 0 },
    { href: "/admin/cotizaciones", label: "Cotizaciones" },
    { href: "/admin/clientes", label: "Clientes" },
    { href: "/admin/proyectos", label: "Proyectos" },
    { href: "/admin/portafolio", label: "Portafolio" },
  ];

  return (
    <>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-kv-sm focus:bg-surface focus:px-3 focus:py-2 focus:text-sm">
        Saltar al contenido
      </a>

      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 lg:px-8">
          <Link href="/admin" aria-label="Kerveno, inicio del panel" className="shrink-0 py-3.5">
            <Image src="/brand/logos/kerveno-logo-primary.svg" alt="Kerveno" width={316} height={87} className="h-6 w-auto" priority />
          </Link>

          {/* escritorio: secciones en la misma fila */}
          <div className="-mb-px hidden flex-1 md:block"><AdminNav items={items} /></div>

          <div className="flex shrink-0 items-center gap-3 text-sm sm:gap-4">
            <Link href="/" className="hidden min-h-10 items-center rounded-kv-sm px-2 text-muted hover:bg-soft hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent sm:inline-flex">
              Ver sitio <span aria-hidden="true" className="ml-1">↗</span>
            </Link>
            <span className="hidden max-w-40 truncate text-muted lg:inline">{displayName}</span>
            <form action={signOut}>
              <button type="submit" className="inline-flex min-h-10 items-center rounded-kv-sm px-2 text-muted underline-offset-4 hover:bg-soft hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-accent">Cerrar sesión</button>
            </form>
          </div>
        </div>

        {/* móvil: secciones en una fila deslizable */}
        <div className="-mb-px overflow-x-auto px-1 md:hidden"><AdminNav items={items} /></div>
      </header>

      <div id="contenido" className="mx-auto w-full max-w-6xl px-4 py-8 lg:px-8">
        {children}
      </div>
    </>
  );
}
