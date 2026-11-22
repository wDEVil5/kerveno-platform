export const PROJECT_STATUSES = [
  "pendiente_inicio", "en_descubrimiento", "en_diseno", "en_desarrollo", "en_revision",
  "entregado", "cerrado", "bloqueado", "cancelado",
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  pendiente_inicio: "Pendiente de inicio",
  en_descubrimiento: "En descubrimiento",
  en_diseno: "En diseño",
  en_desarrollo: "En desarrollo",
  en_revision: "En revisión",
  entregado: "Entregado",
  cerrado: "Cerrado",
  bloqueado: "Bloqueado",
  cancelado: "Cancelado",
};

export const PROJECT_REASON_REQUIRED: readonly string[] = ["bloqueado", "cancelado"];
const ACTIVE = PROJECT_STATUSES.slice(0, 5);

// Refleja las reglas de set_project_status (la base de datos es la que manda); sirve para ofrecer solo opciones válidas.
export function nextStatuses(s: ProjectStatus): ProjectStatus[] {
  if (s === "cerrado" || s === "cancelado") return [];
  const out: ProjectStatus[] = [];
  const i = ACTIVE.indexOf(s);
  if (s === "bloqueado") out.push(...ACTIVE);
  else if (i >= 0) {
    // el paso natural hacia adelante va primero: es la opción preseleccionada
    out.push(i < ACTIVE.length - 1 ? ACTIVE[i + 1] : "entregado", ...ACTIVE.slice(0, i), "bloqueado");
  } else if (s === "entregado") out.push("en_revision", "cerrado");
  out.push("cancelado");
  return out;
}
