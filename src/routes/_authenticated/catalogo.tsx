import { createFileRoute } from "@tanstack/react-router";
import { AccountHome } from "@/components/account-home";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_authenticated/catalogo")({
  head: () => pageHead("Catálogo", "Catálogo de la Biblioteca UTP-CRPO."),
  component: Catalog,
});
function Catalog() {
  const { account } = Route.useRouteContext();
  return <AccountHome account={account} />;
}
