import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, SearchX } from "lucide-react";
import { LibraryShell } from "@/components/library-shell";
import { BookCover } from "@/components/book-cover";
import { Button } from "@/components/ui/button";
import { areasQuery, catalogQuery } from "@/lib/library-queries";
import { cleanSearch, PAGE_SIZE } from "@/lib/library";
import { LibraryError, LibraryNotFound } from "@/components/library-feedback";
import { pageHead } from "@/lib/page-head";
type Search = { q?: string; area?: string; disp?: boolean; page?: number };
export const Route = createFileRoute("/_authenticated/catalogo")({
  head: () => pageHead("Catálogo", "Catálogo de la Biblioteca UTP-CRPO."),
  validateSearch: (s: Record<string, unknown>): Search => ({
    ...(typeof s["q"] === "string" && s["q"] ? { q: s["q"] } : {}),
    ...(typeof s["area"] === "string" && s["area"] ? { area: s["area"] } : {}),
    ...(s["disp"] === true || s["disp"] === "true" ? { disp: true } : {}),
    ...(Number.isFinite(Number(s["page"])) && Number(s["page"]) > 1
      ? { page: Math.min(100000, Math.floor(Number(s["page"]))) }
      : {}),
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) =>
    Promise.all([
      context.queryClient.ensureQueryData(areasQuery),
      context.queryClient.ensureQueryData(
        catalogQuery(
          cleanSearch(deps.q ?? ""),
          deps.area ?? "",
          !!deps.disp,
          deps.page ?? 1,
          PAGE_SIZE,
        ),
      ),
    ]),
  errorComponent: LibraryError,
  notFoundComponent: LibraryNotFound,
  component: Catalog,
});
function Catalog() {
  const { account } = Route.useRouteContext();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const q = cleanSearch(search.q ?? "");
  const requestedPage = search.page ?? 1;
  const [text, setText] = useState(search.q ?? "");
  useEffect(() => setText(search.q ?? ""), [search.q]);
  const areas = useSuspenseQuery(areasQuery);
  const result = useSuspenseQuery(
    catalogQuery(q, search.area ?? "", !!search.disp, requestedPage, PAGE_SIZE),
  );
  const page = result.data.currentPage;
  const total = result.data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total ? (page - 1) * PAGE_SIZE + 1 : 0;
  const to = Math.min(page * PAGE_SIZE, total);
  return (
    <LibraryShell role={account.rol} name={account.nombre}>
      <main className="page-main">
        <div className="eyebrow">EXPLORA EL CONOCIMIENTO</div>
        <h1 className="page-title">Encuentra tu próxima lectura</h1>
        <form
          className="search-bar"
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({
              to: ".",
              search: (p) => ({
                ...(p.area ? { area: p.area } : {}),
                ...(p.disp ? { disp: true } : {}),
                ...(text.trim() ? { q: text.trim() } : {}),
              }),
            });
          }}
        >
          <input
            aria-label="Buscar en el catálogo"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Título, autor o palabra clave"
          />
          <Button type="submit">
            Buscar <ArrowRight />
          </Button>
        </form>
        <div className="catalog-layout">
          <aside className="filters">
            <h2>Filtrar resultados</h2>
            <fieldset>
              <legend>Disponibilidad</legend>
              {[
                { label: "Todos los ejemplares", value: undefined },
                { label: "Disponibles en biblioteca", value: true },
              ].map((o) => (
                <label key={o.label} className="radio">
                  <input
                    type="radio"
                    name="disp"
                    checked={!!search.disp === !!o.value}
                    onChange={() =>
                      void navigate({
                        to: ".",
                        search: (p) => ({
                          ...(p.q ? { q: p.q } : {}),
                          ...(p.area ? { area: p.area } : {}),
                          ...(o.value ? { disp: true } : {}),
                        }),
                      })
                    }
                  />
                  {o.label}
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend>Área de conocimiento</legend>
              <div className="area-chips">
                {areas.data?.length === 0 && <p className="muted-small">Sin áreas registradas</p>}
                {areas.data?.map((a) => (
                  <Button
                    variant="ghost"
                    type="button"
                    key={a}
                    className={search.area === a ? "chip selected" : "chip"}
                    aria-pressed={search.area === a}
                    onClick={() =>
                      void navigate({
                        to: ".",
                        search: (p) => ({
                          ...(p.q ? { q: p.q } : {}),
                          ...(p.disp ? { disp: true } : {}),
                          ...(p.area !== a ? { area: a } : {}),
                        }),
                      })
                    }
                  >
                    {a}
                  </Button>
                ))}
              </div>
            </fieldset>
          </aside>
          <section>
            <div className="results-head">
              <strong>
                {total} {total === 1 ? "resultado" : "resultados"}
                {q ? ` para «${q}»` : ""}
              </strong>
              <span>Orden: relevancia</span>
            </div>
            {result.isError && (
              <p className="form-message">No pudimos cargar el catálogo. Intenta de nuevo.</p>
            )}
            {result.data && result.data.books.length === 0 ? (
              <div className="empty-state boxed">
                <SearchX />
                <h2>
                  {q || search.area || search.disp
                    ? "No encontramos libros"
                    : "Aún no hay libros en el catálogo"}
                </h2>
                <p>
                  {q || search.area || search.disp
                    ? "Prueba con otras palabras o quita los filtros."
                    : "La biblioteca está registrando nuevos títulos."}
                </p>
              </div>
            ) : (
              <div className="result-list">
                {result.data?.books.map((b) => (
                  <article key={b.libro_id} className="result-card">
                    <BookCover url={b.portada_url} title={b.titulo} size="sm" />
                    <div className="result-info">
                      <h3>{b.titulo}</h3>
                      <p>{b.autor}</p>
                      <small>
                        {[b.edicion, b.anio].filter(Boolean).join(" · ") || b.area_conocimiento}
                      </small>
                      <span className="copies">
                        {b.copias_disponibles} de {b.copias_totales} ejemplares disponibles
                      </span>
                    </div>
                    <Button asChild variant="secondary" className="soft-button">
                      <Link to="/libro/$libroId" params={{ libroId: String(b.libro_id) }}>
                        Ver libro <ArrowRight />
                      </Link>
                    </Button>
                  </article>
                ))}
              </div>
            )}
            {total > 0 && (
              <div className="pager">
                <span>
                  Mostrando {from}–{to} de {total} libros
                </span>
                <div>
                  <Button
                    variant="ghost"
                    disabled={page === 1}
                    onClick={() =>
                      void navigate({ to: ".", search: (p) => ({ ...p, page: page - 1 }) })
                    }
                  >
                    Anterior
                  </Button>
                  {Array.from(
                    { length: Math.min(5, pages) },
                    (_, i) => Math.max(1, Math.min(page - 2, pages - 4)) + i,
                  ).map((n) => (
                    <Button
                      size="icon"
                      variant={n === page ? "default" : "outline"}
                      key={n}
                      type="button"
                      className={n === page ? "active" : ""}
                      aria-current={n === page ? "page" : undefined}
                      onClick={() => void navigate({ to: ".", search: (p) => ({ ...p, page: n }) })}
                    >
                      {n}
                    </Button>
                  ))}
                  <Button
                    variant="ghost"
                    disabled={page === pages}
                    onClick={() =>
                      void navigate({ to: ".", search: (p) => ({ ...p, page: page + 1 }) })
                    }
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </LibraryShell>
  );
}
