import Image from "next/image";
import Link from "next/link";

const nav = [
  ["/servicios", "Servicios"],
  ["/proyectos", "Trabajo"],
  ["/nosotros", "Nosotros"],
  ["/contacto", "Contacto"],
] as const;

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link href="/" aria-label="Kerveno">
          <Image src="/brand/logos/kerveno-logo-primary.svg" alt="Kerveno" width={316} height={87} className="h-8 w-auto" priority />
        </Link>
        <nav className="flex gap-6 text-sm">
          {nav.map(([href, label]) => (
            <Link key={href} href={href}>{label}</Link>
          ))}
        </nav>
      </header>
      {children}
      <footer className="mx-auto mt-16 flex max-w-5xl flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-6 text-sm text-muted">
        <span>© Kerveno</span>
        <nav className="flex gap-5" aria-label="Legal">
          <Link href="/privacidad">Privacidad</Link>
          <Link href="/terminos">Términos</Link>
        </nav>
      </footer>
    </>
  );
}
