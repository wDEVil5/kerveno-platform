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

import type { Tone } from "@/components/admin/ui";
import type { TabDef } from "@/lib/tabs";

export const PROJECT_TONE: Record<ProjectStatus, Tone> = {
  pendiente_inicio: "neutral", en_descubrimiento: "info", en_diseno: "info", en_desarrollo: "info",
  en_revision: "info", entregado: "success", cerrado: "neutral", bloqueado: "warning", cancelado: "danger",
};

export const PROJECT_TABS: TabDef[] = [
  { key: "activos", label: "Activos", statuses: ["pendiente_inicio", "en_descubrimiento", "en_diseno", "en_desarrollo", "en_revision", "bloqueado"] },
  { key: "entregados", label: "Entregados", statuses: ["entregado"] },
  { key: "cerrados", label: "Cerrados", statuses: ["cerrado", "cancelado"] },
  { key: "todos", label: "Todos", statuses: null },
];

export const PROJECT_STAGES = ACTIVE;

// Paso natural hacia adelante (acción de un clic en la ficha)
export const PROJECT_NEXT: Partial<Record<ProjectStatus, ProjectStatus>> = {
  pendiente_inicio: "en_descubrimiento", en_descubrimiento: "en_diseno", en_diseno: "en_desarrollo",
  en_desarrollo: "en_revision", en_revision: "entregado", entregado: "cerrado",
};

// Etapas que se muestran en el indicador de avance
export const STEPPER: ProjectStatus[] = ["pendiente_inicio", "en_descubrimiento", "en_diseno", "en_desarrollo", "en_revision", "entregado"];
export function stepIndex(s: ProjectStatus) {
  if (s === "cerrado") return STEPPER.length;
  return STEPPER.indexOf(s); // -1 si está bloqueado o cancelado
}

export const STEPPER_LABEL: Record<string, string> = {
  pendiente_inicio: "Inicio", en_descubrimiento: "Descubrimiento", en_diseno: "Diseño",
  en_desarrollo: "Desarrollo", en_revision: "Revisión", entregado: "Entregado",
};

// Texto del botón de un clic: verbos naturales en vez de «Pasar a en revisión»
export const PROJECT_NEXT_LABEL: Partial<Record<ProjectStatus, string>> = {
  pendiente_inicio: "Iniciar descubrimiento", en_descubrimiento: "Pasar a diseño", en_diseno: "Pasar a desarrollo",
  en_desarrollo: "Enviar a revisión", en_revision: "Marcar como entregado", entregado: "Cerrar proyecto",
};
