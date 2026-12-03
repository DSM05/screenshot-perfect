import { createFileRoute, redirect, Outlet } from "@tanstack/react-router";
import { LibraryShell } from "@/components/library-shell";
import { LibraryError } from "@/components/library-feedback";
export const Route = createFileRoute("/_authenticated/administracion")({
  beforeLoad: ({ context }) => {
    if (context.account.rol !== "administrador") throw redirect({ to: "/inicio" });
  },
  errorComponent: LibraryError,
  component: Admin,
});
function Admin() {
  const { account } = Route.useRouteContext();
  return <LibraryShell role={account.rol} name={account.nombre}><main className="page-main admin-main"><Outlet /></main></LibraryShell>;
}
