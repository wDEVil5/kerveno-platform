import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Verifica sesión + perfil admin activo. Llamar en cada página/acción del panel.
export const requireAdmin = cache(async () => {
  await connection(); // siempre se evalúa por petición, nunca en el prerender
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("admin_profiles")
    .select("display_name")
    .eq("user_id", user.id)
    .eq("active", true)
    .maybeSingle();
  if (!profile) redirect("/login");

  return { userId: user.id, displayName: profile.display_name as string };
});
