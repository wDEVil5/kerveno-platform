import Link from "next/link";
import { Brand } from "./brand";

const COLUMNS = [
  ["Empresa", [["Nosotros", "/nosotros"], ["Portafolio", "/proyectos"], ["Contacto", "/contacto"]]],
  ["Servicios", [["Todos los servicios", "/servicios"], ["Desarrollo web", "/servicios/desarrollo-web"], ["Software a medida", "/servicios/software"], ["Automatización", "/servicios/automatizacion"]]],
  ["Información", [["Privacidad", "/privacidad"], ["Términos", "/terminos"]]],
] as const;

export function SiteFooter({ showProjects }: { showProjects: boolean }) {
  return (
    <footer className="border-t border-border bg-surface text-foreground">
      <div className="mx-auto max-w-329 px-6 pt-12 pb-8 sm:px-10 lg:px-12 lg:pt-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start">
          <div className="grid justify-items-start gap-2.5">
            <Brand large />
            <p className="text-[15px] font-medium text-muted">Digital Engineering &amp; Software</p>
            <p className="text-[14px] text-muted">Chile</p>
            <a href="mailto:equipo@kerveno.cl" className="text-[14px] text-muted underline-offset-4 hover:text-foreground hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris">
              equipo@kerveno.cl
            </a>
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-3 sm:gap-x-8">
            {COLUMNS.map(([title, links]) => (
              <nav key={title} aria-label={title}>
                <p className="mb-2 text-sm font-semibold">{title}</p>
                <ul role="list">
                  {links.filter(([, href]) => showProjects || href !== "/proyectos").map(([label, href]) => (
                    <li key={label}>
                      <Link href={href} className="inline-flex min-h-11 w-fit items-center rounded-sm text-[14px] leading-snug text-muted underline-offset-3 hover:text-iris hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris">{label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <p className="mt-8 border-t border-border pt-5 text-[12px] text-muted">© 2026 Kerveno</p>
      </div>
    </footer>
  );
}
