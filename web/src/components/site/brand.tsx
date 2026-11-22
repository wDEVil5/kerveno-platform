import Link from "next/link";

/** Marca "Kerveno." del diseño: isotipo K + texto + punto iris cuadrado. */
export function Brand({ large = false, onNavigate }: { large?: boolean; onNavigate?: () => void }) {
  return (
    <Link href="/" onNavigate={onNavigate} aria-label="Kerveno, inicio" className={`inline-flex items-center ${large ? "gap-[14px]" : "gap-[6px]"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={large ? "/home/isotipo-footer.svg" : "/home/isotipo.svg"} alt="" className={large ? "h-[52px] w-[49px]" : "h-[25px] w-6"} />
      <span className={`font-display font-bold leading-none tracking-[-0.02em] ${large ? "text-[55px]" : "text-[26px]"}`}>
        Kerveno<span className={`ml-[1px] inline-block bg-iris ${large ? "size-[9px]" : "size-[4px]"}`} aria-hidden />
      </span>
    </Link>
  );
}
