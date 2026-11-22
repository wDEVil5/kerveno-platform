"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/features/auth/session";
import { createClient } from "@/lib/supabase/server";
import { PROJECT_REASON_REQUIRED, PROJECT_STATUSES } from "./status";

export type ProjectActionState = {
  ok?: boolean;
  message?: string;
  values?: Record<string, string>; // conserva lo escrito si hay error
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const text = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

function fail(error: { code?: string; message: string }, what: string, values?: Record<string, string>): ProjectActionState {
  console.error(`${what} falló`, error.code);
  if (error.code === "22023") return { message: error.message, values };
  return { message: "No se pudo completar la acción. Inténtalo de nuevo.", values };
}

// Proyecto desde una cotización aceptada: el nombre parte del título de la cotización.
export async function createProjectFromQuote(quoteId: string): Promise<void> {
  await requireAdmin();
  if (!UUID.test(quoteId)) redirect("/admin/cotizaciones");
  const supabase = await createClient();
  const { data: quote } = await supabase.from("quotes").select("title").eq("id", quoteId).maybeSingle();
  if (!quote) redirect("/admin/cotizaciones");
  const { data, error } = await supabase.rpc("create_project", {
    p_client_id: null, p_quote_id: quoteId, p_name: quote.title, p_due_at: null, p_exception_reason: null,
  });
  if (error || !data) {
    console.error("create_project falló", error?.code);
    redirect(`/admin/cotizaciones/${quoteId}`);
  }
  revalidatePath("/admin/proyectos");
  redirect(`/admin/proyectos/${data.id}`);
}

// Excepción administrativa documentada: proyecto sin cotización aceptada.
export async function createProjectException(_prev: ProjectActionState, fd: FormData): Promise<ProjectActionState> {
  await requireAdmin();
  const values = { client_id: text(fd, "client_id"), name: text(fd, "name"), due_at: text(fd, "due_at"), reason: text(fd, "reason") };
  if (!UUID.test(values.client_id)) return { message: "Selecciona un cliente.", values };
  if (!values.name || values.name.length > 200) return { message: "Indica un nombre (máx. 200 caracteres).", values };
  if (values.due_at && !DATE.test(values.due_at)) return { message: "Fecha de entrega no válida.", values };
  if (!values.reason) return { message: "Documenta el motivo de la excepción.", values };
  if (values.reason.length > 2000) return { message: "El motivo es demasiado largo.", values };

  const { data, error } = await (await createClient()).rpc("create_project", {
    p_client_id: values.client_id, p_quote_id: null, p_name: values.name,
    p_due_at: values.due_at || null, p_exception_reason: values.reason,
  });
  if (error || !data) return fail(error ?? { message: "" }, "create_project", values);
  revalidatePath("/admin/proyectos");
  redirect(`/admin/proyectos/${data.id}`);
}

export async function changeProjectStatus(projectId: string, _prev: ProjectActionState, fd: FormData): Promise<ProjectActionState> {
  await requireAdmin();
  const status = text(fd, "status");
  const note = text(fd, "note");
  const values = { status, note };
  if (!UUID.test(projectId) || !(PROJECT_STATUSES as readonly string[]).includes(status)) {
    return { message: "Solicitud no válida.", values };
  }
  if (PROJECT_REASON_REQUIRED.includes(status) && !note) return { message: "Indica un motivo para este estado.", values };
  if (note.length > 4000) return { message: "La nota es demasiado larga (máx. 4000).", values };

  const { error } = await (await createClient()).rpc("set_project_status", {
    p_id: projectId, p_new_status: status, p_note: note || null,
  });
  if (error) return fail(error, "set_project_status", values);
  revalidatePath(`/admin/proyectos/${projectId}`);
  revalidatePath("/admin/proyectos");
  return { ok: true, message: "Estado actualizado." };
}

export async function addProjectNote(projectId: string, _prev: ProjectActionState, fd: FormData): Promise<ProjectActionState> {
  await requireAdmin();
  const note = text(fd, "note");
  const values = { note };
  if (!UUID.test(projectId)) return { message: "Solicitud no válida.", values };
  if (!note) return { message: "Escribe una nota.", values };
  if (note.length > 4000) return { message: "La nota es demasiado larga (máx. 4000).", values };

  const { error } = await (await createClient()).rpc("add_project_note", { p_id: projectId, p_note: note });
  if (error) return fail(error, "add_project_note", values);
  revalidatePath(`/admin/proyectos/${projectId}`);
  return { ok: true, message: "Nota guardada." };
}

export async function updateProject(projectId: string, _prev: ProjectActionState, fd: FormData): Promise<ProjectActionState> {
  await requireAdmin();
  const name = text(fd, "name");
  const due = text(fd, "due_at");
  const values = { name, due_at: due };
  if (!UUID.test(projectId)) return { message: "Solicitud no válida.", values };
  if (!name || name.length > 200) return { message: "Indica un nombre (máx. 200 caracteres).", values };
  if (due && !DATE.test(due)) return { message: "Fecha de entrega no válida.", values };

  const { error } = await (await createClient()).rpc("update_project", { p_id: projectId, p_name: name, p_due_at: due || null });
  if (error) return fail(error, "update_project", values);
  revalidatePath(`/admin/proyectos/${projectId}`);
  revalidatePath("/admin/proyectos");
  return { ok: true, message: "Datos guardados." };
}
