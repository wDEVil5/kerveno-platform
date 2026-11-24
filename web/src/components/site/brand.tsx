import Link from "next/link";

/** Marca "Kerveno." del diseño: isotipo K + texto + punto iris cuadrado. */
export function Brand({ large = false, onNavigate }: { large?: boolean; onNavigate?: () => void }) {
  return (
    <Link href="/" onNavigate={onNavigate} aria-label="Kerveno, inicio" className={`inline-flex items-center ${large ? "gap-3.5" : "min-h-11 gap-1.5"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={large ? "/home/isotipo-footer.svg" : "/home/isotipo.svg"} alt="" className={large ? "h-13 w-12.25" : "h-6.25 w-6"} />
      <span className={`font-display font-bold leading-none tracking-[-0.02em] ${large ? "text-[55px]" : "text-[26px]"}`}>
        Kerveno<span className={`ml-px inline-block bg-iris ${large ? "size-2.25" : "size-1"}`} aria-hidden />
      </span>
    </Link>
  );
}
