import { createFileRoute } from "@tanstack/react-router";
import { AuthScreen } from "@/components/auth-screen";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead("Acceso", "Inicia sesión o crea tu cuenta de estudiante en la Biblioteca UTP-CRPO."),
  component: AuthScreen,
});
