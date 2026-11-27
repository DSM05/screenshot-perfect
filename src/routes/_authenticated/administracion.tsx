import { createFileRoute, redirect } from "@tanstack/react-router";
import { AccountHome } from "@/components/account-home";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_authenticated/administracion")({
  head: () => pageHead("Administración", "Acceso administrativo a la Biblioteca UTP-CRPO."),
  beforeLoad: ({ context }) => {
    if (context.account.rol !== "administrador") throw redirect({ to: "/inicio" });
  },
  component: Admin,
});
function Admin() {
  const { account } = Route.useRouteContext();
  return <AccountHome account={account} />;
}
