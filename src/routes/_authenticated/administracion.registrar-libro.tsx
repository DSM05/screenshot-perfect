import { createFileRoute } from "@tanstack/react-router";
import { AdminBookEditor } from "@/components/admin-book-editor";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_authenticated/administracion/registrar-libro")({
  head: () => pageHead("Registrar libro", "Agregar libros al catálogo de la Biblioteca UTP-CRPO."),
  component: RegisterBook,
});
function RegisterBook() { return <AdminBookEditor />; }