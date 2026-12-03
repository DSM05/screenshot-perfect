import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { AdminBookEditor } from "@/components/admin-book-editor";
import { adminBookQuery } from "@/lib/admin-queries";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_authenticated/administracion/libros/$libroId")({
  head: () => pageHead("Editar libro", "Información bibliográfica y ejemplares de la Biblioteca UTP-CRPO."),
  loader: ({ context, params }) => { const id = Number(params.libroId); if (!Number.isInteger(id) || id < 0 || id > 999999) throw notFound(); return context.queryClient.ensureQueryData(adminBookQuery(id)); },
  component: EditBook,
});
function EditBook() { const { libroId } = Route.useParams(); const book = useSuspenseQuery(adminBookQuery(Number(libroId))).data; return <AdminBookEditor key={book.libro_id} book={book} />; }