import { useState } from "react";
import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen } from "lucide-react";
import { LibraryShell } from "@/components/library-shell";
import { BookCover } from "@/components/book-cover";
import { Button } from "@/components/ui/button";
import { myLoansQuery, recommendedQuery } from "@/lib/library-queries";
import { LibraryError, LibraryNotFound } from "@/components/library-feedback";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_authenticated/inicio")({
  head: () => pageHead("Inicio", "Busca libros en la Biblioteca UTP-CRPO."),
  beforeLoad: ({ context }) => {
    if (context.account.rol === "administrador") throw redirect({ to: "/administracion" });
  },
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(myLoansQuery(context.account.usuario_id)),
      context.queryClient.ensureQueryData(recommendedQuery),
    ]),
  errorComponent: LibraryError,
  notFoundComponent: LibraryNotFound,
  component: Home,
});
function Home() {
  const { account } = Route.useRouteContext();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const loans = useSuspenseQuery(myLoansQuery(account.usuario_id));
  const books = useSuspenseQuery(recommendedQuery);
  const active = loans.data?.filter((l) => l.estado === "activo").length ?? 0;
  return (
    <LibraryShell role={account.rol} name={account.nombre}>
      <main className="page-main">
        <section className="hero-band">
          <div>
            <p className="hero-kicker">Biblioteca UTP, más cerca de ti.</p>
            <h1>Busca el libro que necesitas para las tareas.</h1>
            <p>Explora el catálogo y encuentra lo que necesitas para aprender.</p>
            <form
              className="search-bar on-hero"
              onSubmit={(e) => {
                e.preventDefault();
                void navigate({ to: "/catalogo", search: q.trim() ? { q: q.trim() } : {} });
              }}
            >
              <input
                aria-label="Buscar libros"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Título, autor o palabra clave"
              />
              <Button type="submit">
                Buscar <ArrowRight />
              </Button>
            </form>
          </div>
          <aside className="hours">
            <span>ABIERTO HOY</span>
            <strong>7:00 — 21:00</strong>
            <p>
              Consulta en sala
              <br />y préstamo a domicilio
            </p>
          </aside>
        </section>
        <section className="greeting-row">
          <div>
            <h2>Hola, {account.nombre}</h2>
            <p>Todo listo para seguir aprendiendo.</p>
          </div>
          <div className="soft-card">
            <strong>
              {active} {active === 1 ? "préstamo activo" : "préstamos activos"}
            </strong>
            <Link to="/perfil">
              Ver mi perfil <ArrowRight />
            </Link>
          </div>
        </section>
        <div className="section-title">
          <h2>Te puede interesar:</h2>
          <Link to="/catalogo">
            Explorar catálogo <ArrowRight />
          </Link>
        </div>
        {books.data && books.data.length === 0 ? (
          <section className="empty-state">
            <BookOpen />
            <h2>Aún no hay libros en el catálogo</h2>
            <p>Vuelve pronto: la biblioteca está registrando nuevos títulos.</p>
          </section>
        ) : (
          <div className="recommend-grid">
            {books.data?.map((b) => (
              <article key={b.libro_id} className="recommend-card">
                <BookCover url={b.portada_url} title={b.titulo} />
                <div>
                  <span className="mini-label">
                    LECTURA RECOMENDADA · {b.area_conocimiento.toUpperCase()}
                  </span>
                  <h3>{b.titulo}</h3>
                  <p>{b.autor}</p>
                  <span className="chip">disponible</span>
                  <Link
                    to="/libro/$libroId"
                    params={{ libroId: String(b.libro_id) }}
                    className="text-link"
                  >
                    Ver libro <ArrowRight />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
        <p className="first-visit">
          <strong>¿Primera visita?</strong> Presenta tu credencial universitaria para solicitar
          hasta 3 libros por 14 días.
        </p>
      </main>
    </LibraryShell>
  );
}
