import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { profileEditSchema } from "@/lib/admin-rules";

export const editUserProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(profileEditSchema)
  .handler(async ({ data, context }) => {
    const { data: allowed, error: roleError } = await context.supabase.rpc("es_administrador");
    if (roleError || !allowed) throw new Error("Acceso denegado");
    const { data: old, error: readError } = await context.supabase.from("profiles").select("*").eq("usuario_id", data.usuario_id).single();
    if (readError || !old) throw new Error("No encontramos al usuario");
    const changedEmail = old.correo_institucional !== data.correo_institucional;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (changedEmail) {
      const { error } = await supabaseAdmin.auth.admin.updateUserById(data.usuario_id, { email: data.correo_institucional });
      if (error) throw new Error("No pudimos cambiar el correo. Comprueba que no esté registrado en otra cuenta.");
    }
    const { error } = await context.supabase.from("profiles").update({ nombre: data.nombre, correo_institucional: data.correo_institucional, telefono: data.telefono }).eq("usuario_id", data.usuario_id);
    if (error) {
      if (changedEmail) await supabaseAdmin.auth.admin.updateUserById(data.usuario_id, { email: old.correo_institucional });
      throw new Error("No pudimos guardar los datos. Inténtalo de nuevo.");
    }
    return { saved: true };
  });