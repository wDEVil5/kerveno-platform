/* eslint-disable @next/next/no-img-element */
/** Icono del diseño: el SVG ya trae su tamaño final; se centra en una caja del tamaño de la ranura. */
export function Ico({ src, size, className = "" }: { src: string; size: number; className?: string }) {
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <img src={src} alt="" />
    </span>
  );
}
