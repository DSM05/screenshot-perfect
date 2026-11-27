import { createFileRoute, redirect } from "@tanstack/react-router";
import { AccountHome } from "@/components/account-home";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_authenticated/inicio")({
  head: () => pageHead("Mi cuenta", "Tu cuenta de estudiante en la Biblioteca UTP-CRPO."),
  beforeLoad: ({ context }) => {
    if (context.account.rol === "administrador") throw redirect({ to: "/administracion" });
  },
  component: Home,
});
function Home() {
  const { account } = Route.useRouteContext();
  return <AccountHome account={account} />;
}
