"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { message?: string; email?: string };

const FAIL = "Correo o contraseña incorrectos."; // mismo mensaje siempre: no revela si la cuenta existe

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { message: FAIL, email };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { message: FAIL, email };

  // Una cuenta válida sin perfil admin activo no entra (RN-02).
  const { data: profile } = await supabase
    .from("admin_profiles").select("user_id").eq("user_id", data.user.id).eq("active", true).maybeSingle();
  if (!profile) {
    await supabase.auth.signOut();
    return { message: FAIL, email };
  }
  redirect("/admin");
}

export async function signOut() {
  await (await createClient()).auth.signOut();
  redirect("/login");
}
