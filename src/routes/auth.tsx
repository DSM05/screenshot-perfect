import { createFileRoute } from "@tanstack/react-router";
import { AuthScreen } from "@/components/auth-screen";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/auth")({
  head: () =>
    pageHead(
      "Iniciar sesión",
      "Accede a tu cuenta de la Biblioteca UTP-CRPO o regístrate como estudiante.",
    ),
  component: AuthScreen,
});
