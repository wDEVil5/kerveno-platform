import { STEPPER, STEPPER_LABEL, stepIndex, type ProjectStatus } from "./status";

// Indicador de avance: hechas (lleno), actual (anillo), pendientes (vacío). Texto siempre presente.
export function Stepper({ status }: { status: ProjectStatus }) {
  const current = stepIndex(status);
  return (
    <ol className="flex" aria-label="Avance del proyecto">
      {STEPPER.map((s, i) => {
        const done = current > i;
        const now = current === i;
        return (
          <li key={s} aria-current={now ? "step" : undefined} className="relative flex-1 pt-4 text-center">
            <span aria-hidden="true" className={`absolute left-0 top-[5px] h-px w-1/2 ${i === 0 ? "opacity-0" : done || now ? "bg-foreground" : "bg-border"}`} />
            <span aria-hidden="true" className={`absolute right-0 top-[5px] h-px w-1/2 ${i === STEPPER.length - 1 ? "opacity-0" : done ? "bg-foreground" : "bg-border"}`} />
            <span aria-hidden="true" className={`absolute left-1/2 top-0 size-[11px] -translate-x-1/2 rounded-full border ${
              done ? "border-foreground bg-foreground" : now ? "border-foreground bg-surface ring-2 ring-accent/40" : "border-border bg-surface"
            }`} />
            <span className={`block text-[11px] leading-tight sm:text-xs ${now ? "font-medium text-foreground" : "text-muted"}`}>
              {STEPPER_LABEL[s]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
