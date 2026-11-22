"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/features/auth/session";
import { createClient } from "@/lib/supabase/server";
import { LEAD_STATUSES, REASON_REQUIRED } from "./status";

export type AdminActionState = {
  ok?: boolean;
  message?: string;
  values?: { status?: string; note?: string }; // conserva lo escrito si hay error
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const text = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function changeStatus(leadId: string, _prev: AdminActionState, fd: FormData): Promise<AdminActionState> {
  await requireAdmin();
  const status = text(fd, "status");
  const note = text(fd, "note");
  const values = { status, note };
  if (!UUID.test(leadId) || !(LEAD_STATUSES as readonly string[]).includes(status)) {
    return { message: "Solicitud no válida.", values };
  }
  if (REASON_REQUIRED.includes(status) && !note) return { message: "Indica un motivo para este estado.", values };
  if (note.length > 4000) return { message: "La nota es demasiado larga (máx. 4000).", values };

  const supabase = await createClient();
  const { data: current } = await supabase.from("leads").select("status").eq("id", leadId).maybeSingle();
  if (!current) return { message: "Oportunidad no encontrada.", values };
  if (current.status === status) return { message: "La oportunidad ya está en ese estado.", values };

  const { error } = await supabase.rpc("set_lead_status", {
    p_lead_id: leadId, p_new_status: status, p_note: note || null,
  });
  if (error) {
    console.error("set_lead_status falló", error.code);
    return { message: "No se pudo cambiar el estado. Inténtalo de nuevo.", values };
  }
  revalidatePath(`/admin/leads/${leadId}`);
  revalidatePath("/admin");
  return { ok: true, message: "Estado actualizado." };
}

export async function addNote(leadId: string, _prev: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const { userId } = await requireAdmin();
  const note = text(fd, "note");
  const values = { note };
  if (!UUID.test(leadId)) return { message: "Solicitud no válida.", values };
  if (!note) return { message: "Escribe una nota.", values };
  if (note.length > 4000) return { message: "La nota es demasiado larga (máx. 4000).", values };

  const { error } = await (await createClient())
    .from("lead_events").insert({ lead_id: leadId, actor_id: userId, type: "note", note });
  if (error) {
    console.error("addNote falló", error.code);
    return { message: "No se pudo guardar la nota. Inténtalo de nuevo.", values };
  }
  revalidatePath(`/admin/leads/${leadId}`);
  return { ok: true, message: "Nota guardada." };
}
