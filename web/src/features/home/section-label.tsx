export function SectionLabel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`text-[14px] font-semibold uppercase tracking-[0.01em] text-muted ${className}`}>{children}</p>;
}
