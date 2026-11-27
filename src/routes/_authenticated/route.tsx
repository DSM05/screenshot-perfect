import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
    const { data: profiles, error: profileError } = await supabase.rpc("mi_cuenta");
    const account = profiles?.[0];
    if (profileError || !account || !account.activo) throw redirect({ to: "/auth" });
    return { account };
  },
  component: Outlet,
});
