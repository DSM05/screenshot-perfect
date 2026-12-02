import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMutation, useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { LibraryShell } from "@/components/library-shell";
import { BookCover } from "@/components/book-cover";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { bookQuery, myLoansQuery } from "@/lib/library-queries";
import { catalogSearch, bookAction, formatDate, formatId, MAX_LIBROS } from "@/lib/library";
import { LibraryError, LibraryNotFound } from "@/components/library-feedback";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_authenticated/libro/$libroId")({
  validateSearch: catalogSearch,
  loader: async ({ context, params }) => {
    if (!/^\d+$/.test(params.libroId) || Number(params.libroId) > 2147483647) throw notFound();
    const [book] = await Promise.all([
      context.queryClient.ensureQueryData(bookQuery(Number(params.libroId))),
      context.queryClient.ensureQueryData(myLoansQuery(context.account.usuario_id)),
    ]);
    return book;
  },
  head: ({ loaderData: b }) => {
    const head = pageHead(
      b?.titulo ?? "Ficha del libro",
      b
        ? `${b.titulo}, de ${b.autor}. Consulta su disponibilidad en la Biblioteca UTP-CRPO.`
        : "Información y disponibilidad del libro.",
    );
    return {
      ...head,
      meta: [
        ...head.meta,
        ...(b?.portada_url?.startsWith("https://")
          ? [
              { property: "og:image", content: b.portada_url },
              { name: "twitter:image", content: b.portada_url },
            ]
          : []),
      ],
    };
  },
  errorComponent: LibraryError,
  notFoundComponent: LibraryNotFound,
  component: BookPage,
});
function BookPage() {
  const { account } = Route.useRouteContext();
  const { libroId } = Route.useParams();
  const search = Route.useSearch();
  const id = Number(libroId);
  const queryClient = useQueryClient();
  const book = useSuspenseQuery(bookQuery(id));
  const loans = useSuspenseQuery(myLoansQuery(account.usuario_id));
  const request = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("solicitar_libro", { libro: id });
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["mis-prestamos"] }),
        queryClient.invalidateQueries({ queryKey: ["libros"] }),
      ]);
    },
  });
  const b = book.data;
  const mine = loans.data?.find(
    (l) => l.libro_id === id && (l.estado === "activo" || l.estado === "solicitado"),
  );
  const abiertos =
    loans.data?.filter((l) => l.estado === "activo" || l.estado === "solicitado").length ?? 0;
  const action = bookAction({
    disponibles: b.copias_disponibles,
    estadoPropio: mine?.estado ?? null,
    abiertos,
  });
  const student = account.rol === "estudiante";
  return (
    <LibraryShell role={account.rol} name={account.nombre}>
      <main className="page-main">
        <div className="book-top">
          <Button asChild variant="link" className="back-link">
            <Link to="/catalogo" search={search}>
              <ArrowLeft /> Volver a resultados
            </Link>
          </Button>
          <nav className="crumbs" aria-label="Migas de pan">
            <Link to="/catalogo">Catálogo</Link> /{" "}
            <Link to="/catalogo" search={{ area: b.area_conocimiento }}>
              {b.area_conocimiento}
            </Link>{" "}
            / <span>{b.titulo}</span>
          </nav>
        </div>
        <div className="book-layout">
          <aside className="panel book-side">
            <BookCover url={b.portada_url} title={b.titulo} size="lg" />
            <p className="mini-label">LIBRO {formatId(b.libro_id)}</p>
            <div className="copies-box">
              {b.copias_disponibles} de {b.copias_totales} ejemplares disponibles
            </div>
            {student && loans.data && (
              <div className="book-action">
                {action === "prestado" && (
                  <>
                    <strong>Ya tienes un ejemplar en préstamo.</strong>
                    <p>Devuélvelo antes del {formatDate(mine?.fecha_limite ?? null)}</p>
                    <Button asChild className="dark-button">
                      <Link to="/perfil">
                        Ver mi préstamo <ArrowRight />
                      </Link>
                    </Button>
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
                    <p>
                      Devuelve un libro o espera la respuesta a tus solicitudes para pedir otro.
                    </p>
                  </>
                )}
                {action === "agotado" && (
                  <Button disabled className="dark-button">
                    No disponible
                  </Button>
                )}
                {action === "solicitar" && (
                  <Button
                    className="dark-button"
                    disabled={request.isPending}
                    onClick={() => request.mutate()}
                  >
                    {request.isPending ? "Enviando…" : "Solicitar libro"} <ArrowRight />
                  </Button>
                )}
                {request.isError && <p className="form-message">{request.error.message}</p>}
              </div>
            )}
            <p className="muted-small">
              Presenta tu credencial en el mostrador para cualquier gestión de tu préstamo.
            </p>
          </aside>
          <section>
            <div className="eyebrow">{b.area_conocimiento.toUpperCase()}</div>
            <h1 className="book-title">{b.titulo}</h1>
            <p className="book-author">{b.autor}</p>
            <span className="chip">{b.area_conocimiento}</span>
            <h2 className="about-title">Acerca de este libro</h2>
            <p className="about-text">{b.descripcion || "Este libro aún no tiene descripción."}</p>
            <dl className="book-facts">
              <div>
                <dt>EDICIÓN</dt>
                <dd>{b.edicion || "—"}</dd>
              </div>
              <div>
                <dt>AÑO</dt>
                <dd>{b.anio ?? "—"}</dd>
              </div>
              <div>
                <dt>IDIOMA</dt>
                <dd>{b.idioma || "—"}</dd>
              </div>
              <div>
                <dt>EDITORIAL</dt>
                <dd>{b.editorial || "—"}</dd>
              </div>
            </dl>
            <div className="panel availability">
              <h2>Disponibilidad</h2>
              <p>
                {b.copias_disponibles} disponibles · {b.copias_totales - b.copias_disponibles}{" "}
                prestados
              </p>
            </div>
          </section>
        </div>
      </main>
    </LibraryShell>
  );
}
