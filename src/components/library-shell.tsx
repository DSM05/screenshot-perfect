import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import logo from "@/assets/logo-utp.png.asset.json";
import { supabase } from "@/integrations/supabase/client";
export function LibraryShell({ children, role, name }: { children: ReactNode; role?: string; name?: string }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  async function logout() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  const student = role === "estudiante";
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
        {student && (
          <nav className="main-nav" aria-label="Principal">
            <Link to="/inicio" activeProps={{ className: "active" }}>Inicio</Link>
            <Link to="/catalogo" activeProps={{ className: "active" }}>Catálogo</Link>
            <Link to="/perfil" activeProps={{ className: "active" }}>Mi perfil</Link>
          </nav>
        )}
        {role === "administrador" && (
          <>
            <span className="admin-badge">ADMINISTRACIÓN</span>
            <nav className="main-nav admin-nav" aria-label="Administración">
              <Link to="/administracion" activeOptions={{ exact: true }} activeProps={{ className: "active" }}>Inicio</Link>
              <Link to="/administracion/catalogo" activeProps={{ className: "active" }}>Catálogo</Link>
              <Link to="/administracion/usuarios" activeProps={{ className: "active" }}>Usuarios</Link>
              <Link to="/administracion/notificaciones" activeProps={{ className: "active" }}>Notificaciones</Link>
            </nav>
          </>
        )}
        {role ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="account-button">
                {student ? "Mi cuenta" : "Administrador"} <ArrowUpRight />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {name && <DropdownMenuLabel>{name}</DropdownMenuLabel>}
              {student && (
                <DropdownMenuItem asChild>
                  <Link to="/perfil">Mi perfil</Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={logout}>
                <LogOut /> Cerrar sesión
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button asChild variant="link">
            <Link to="/catalogo">
              Volver al catálogo <ArrowRight />
            </Link>
          </Button>
        )}
      </header>
      {student && (
        <nav className="mobile-nav" aria-label="Secciones">
          <Link to="/inicio" activeProps={{ className: "active" }}>Inicio</Link>
          <Link to="/catalogo" activeProps={{ className: "active" }}>Catálogo</Link>
          <Link to="/perfil" activeProps={{ className: "active" }}>Mi perfil</Link>
        </nav>
      )}
      {role === "administrador" && (
        <nav className="mobile-nav admin-mobile-nav" aria-label="Secciones de administración">
          <Link to="/administracion" activeOptions={{ exact: true }} activeProps={{ className: "active" }}>Inicio</Link>
          <Link to="/administracion/catalogo" activeProps={{ className: "active" }}>Catálogo</Link>
          <Link to="/administracion/usuarios" activeProps={{ className: "active" }}>Usuarios</Link>
          <Link to="/administracion/notificaciones" activeProps={{ className: "active" }}>Notificaciones</Link>
        </nav>
      )}
      {children}
      <footer className="site-footer">
        <strong>BIBLIOTECA UNIVERSITARIA</strong>
        <span>Conocimiento que te acompaña.</span>
        <span>Lun-vie · 7:00 a 21:00</span>
      </footer>
    </div>
  );
}
