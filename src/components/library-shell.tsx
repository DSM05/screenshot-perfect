import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo-utp.png.asset.json";
import { supabase } from "@/integrations/supabase/client";
export function LibraryShell({ children, role }: { children: ReactNode; role?: string }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  async function logout() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  return (
    <div className="site-shell">
      <header className="site-header">
        <Link
          to={role === "administrador" ? "/administracion" : role ? "/inicio" : "/catalogo"}
          className="brand"
        >
          <img src={logo.url} alt="Logo UTP" />
          <span>Biblioteca UTP-CRPO</span>
        </Link>
        {role ? (
          <Button variant="outline" onClick={logout}>
            <LogOut />
            Cerrar sesión
          </Button>
        ) : (
          <Button asChild variant="link">
            <Link to="/catalogo">
              Volver al catálogo <ArrowRight />
            </Link>
          </Button>
        )}
      </header>
      {children}
      <footer className="site-footer">
        <strong>BIBLIOTECA UNIVERSITARIA</strong>
        <span>Conocimiento que te acompaña.</span>
        <span>Lun-vie · 7:00 a 21:00</span>
      </footer>
    </div>
  );
}
