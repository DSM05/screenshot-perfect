import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { LibraryShell } from "@/components/library-shell";
import { BookCover } from "@/components/book-cover";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { bookQuery, myLoansQuery } from "@/lib/library-queries";
import { bookAction, formatDate, MAX_LIBROS } from "@/lib/library";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_authenticated/libro/$libroId")({
  head: () => pageHead("Ficha del libro", "Información y disponibilidad del libro."),
  component: BookPage,
});
function BookPage() {
  const { account } = Route.useRouteContext();
  const { libroId } = Route.useParams();
  const router = useRouter();
  const id = Number(libroId);
  const queryClient = useQueryClient();
  const book = useQuery({ ...bookQuery(id), enabled: Number.isInteger(id) });
  const loans = useQuery(myLoansQuery(account.usuario_id));
  const request = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("solicitar_libro", { libro: id });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mis-prestamos"] }),
  });
  const b = book.data;
  const mine = loans.data?.find((l) => l.libro_id === id && (l.estado === "activo" || l.estado === "solicitado"));
  const abiertos = loans.data?.filter((l) => l.estado === "activo" || l.estado === "solicitado").length ?? 0;
  if (book.isLoading) return <LibraryShell role={account.rol} name={account.nombre}><main className="page-main"><p>Cargando…</p></main></LibraryShell>;
  if (!b)
    return (
      <LibraryShell role={account.rol} name={account.nombre}>
        <main className="page-main empty-state">
          <h2>No encontramos este libro</h2>
          <Link to="/catalogo" className="text-link">Volver al catálogo <ArrowRight /></Link>
        </main>
      </LibraryShell>
    );
  const action = bookAction({ disponibles: b.copias_disponibles, estadoPropio: mine?.estado ?? null, abiertos });
  const student = account.rol === "estudiante";
  return (
    <LibraryShell role={account.rol} name={account.nombre}>
      <main className="page-main">
        <div className="book-top">
          <button type="button" className="back-link" onClick={() => router.history.back()}><ArrowLeft /> Volver a resultados</button>
          <nav className="crumbs" aria-label="Migas de pan">
            <Link to="/catalogo">Catálogo</Link> / <Link to="/catalogo" search={{ area: b.area_conocimiento }}>{b.area_conocimiento}</Link> / <span>{b.titulo}</span>
          </nav>
        </div>
        <div className="book-layout">
          <aside className="panel book-side">
            <BookCover url={b.portada_url} title={b.titulo} size="lg" />
            <div className="copies-box">{b.copias_disponibles} de {b.copias_totales} ejemplares disponibles</div>
            {student && loans.data && (
              <div className="book-action">
                {action === "prestado" && (
                  <>
                    <strong>Ya tienes un ejemplar en préstamo.</strong>
                    <p>Devuélvelo antes del {formatDate(mine!.fecha_limite)}</p>
                    <Button asChild className="dark-button"><Link to="/perfil">Ver mi préstamo <ArrowRight /></Link></Button>
                  </>
                )}
                {action === "pendiente" && (
                  <>
                    <strong>Solicitud enviada, pendiente de revisión.</strong>
                    <p>La biblioteca revisará tu solicitud pronto.</p>
                  </>
                )}
                {action === "limite" && (
                  <>
                    <strong>Alcanzaste el máximo de {MAX_LIBROS} libros.</strong>
                    <p>Devuelve un libro o espera la respuesta a tus solicitudes para pedir otro.</p>
                  </>
                )}
                {action === "agotado" && <Button disabled className="dark-button">No disponible</Button>}
                {action === "solicitar" && (
                  <Button className="dark-button" disabled={request.isPending} onClick={() => request.mutate()}>
                    {request.isPending ? "Enviando…" : "Solicitar libro"} <ArrowRight />
                  </Button>
                )}
                {request.isError && <p className="form-message">{request.error.message}</p>}
              </div>
            )}
            <p className="muted-small">Presenta tu credencial en el mostrador para cualquier gestión de tu préstamo.</p>
          </aside>
          <section>
            <div className="eyebrow">{b.area_conocimiento.toUpperCase()}</div>
            <h1 className="book-title">{b.titulo}</h1>
            <p className="book-author">{b.autor}</p>
            <span className="chip">{b.area_conocimiento}</span>
            <h2 className="about-title">Acerca de este libro</h2>
            <p className="about-text">{b.descripcion || "Este libro aún no tiene descripción."}</p>
            <dl className="book-facts">
              <div><dt>EDICIÓN</dt><dd>{b.edicion || "—"}</dd></div>
              <div><dt>AÑO</dt><dd>{b.anio ?? "—"}</dd></div>
              <div><dt>IDIOMA</dt><dd>{b.idioma || "—"}</dd></div>
              <div><dt>EDITORIAL</dt><dd>{b.editorial || "—"}</dd></div>
            </dl>
            <div className="panel availability">
              <h2>Disponibilidad</h2>
              <p>{b.copias_disponibles} disponibles · {b.copias_totales - b.copias_disponibles} prestados</p>
            </div>
          </section>
        </div>
      </main>
    </LibraryShell>
  );
}
