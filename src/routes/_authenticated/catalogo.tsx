import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, SearchX } from "lucide-react";
import { LibraryShell } from "@/components/library-shell";
import { BookCover } from "@/components/book-cover";
import { Button } from "@/components/ui/button";
import { areasQuery, catalogQuery } from "@/lib/library-queries";
import { cleanSearch, PAGE_SIZE } from "@/lib/library";
import { pageHead } from "@/lib/page-head";
type Search = { q?: string; area?: string; disp?: boolean; page?: number };
export const Route = createFileRoute("/_authenticated/catalogo")({
  head: () => pageHead("Catálogo", "Catálogo de la Biblioteca UTP-CRPO."),
  validateSearch: (s: Record<string, unknown>): Search => ({
    q: typeof s["q"] === "string" && s["q"] ? s["q"] : undefined,
    area: typeof s["area"] === "string" && s["area"] ? s["area"] : undefined,
    disp: s["disp"] === true || s["disp"] === "true" ? true : undefined,
    page: Number(s["page"]) > 1 ? Math.floor(Number(s["page"])) : undefined,
  }),
  component: Catalog,
});
function Catalog() {
  const { account } = Route.useRouteContext();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const q = cleanSearch(search.q ?? "");
  const page = search.page ?? 1;
  const [text, setText] = useState(search.q ?? "");
  useEffect(() => setText(search.q ?? ""), [search.q]);
  const areas = useQuery(areasQuery);
  const result = useQuery(catalogQuery(q, search.area ?? "", !!search.disp, page, PAGE_SIZE));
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
            void navigate({ to: ".", search: (p) => ({ ...p, q: text.trim() || undefined, page: undefined }) });
          }}
        >
          <input aria-label="Buscar en el catálogo" value={text} onChange={(e) => setText(e.target.value)} placeholder="Título, autor o palabra clave" />
          <Button type="submit">Buscar <ArrowRight /></Button>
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
                    checked={search.disp === o.value}
                    onChange={() => void navigate({ to: ".", search: (p) => ({ ...p, disp: o.value, page: undefined }) })}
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
                  <button
                    type="button"
                    key={a}
                    className={search.area === a ? "chip selected" : "chip"}
                    aria-pressed={search.area === a}
                    onClick={() =>
                      void navigate({ to: ".", search: (p) => ({ ...p, area: p.area === a ? undefined : a, page: undefined }) })
                    }
                  >
                    {a}
                  </button>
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
            {result.isError && <p className="form-message">No pudimos cargar el catálogo. Intenta de nuevo.</p>}
            {result.data && result.data.books.length === 0 ? (
              <div className="empty-state boxed">
                <SearchX />
                <h2>{q || search.area || search.disp ? "No encontramos libros" : "Aún no hay libros en el catálogo"}</h2>
                <p>{q || search.area || search.disp ? "Prueba con otras palabras o quita los filtros." : "La biblioteca está registrando nuevos títulos."}</p>
              </div>
            ) : (
              <div className="result-list">
                {result.data?.books.map((b) => (
                  <article key={b.libro_id} className="result-card">
                    <BookCover url={b.portada_url} title={b.titulo} size="sm" />
                    <div className="result-info">
                      <h3>{b.titulo}</h3>
                      <p>{b.autor}</p>
                      <small>{[b.edicion, b.anio].filter(Boolean).join(" · ") || b.area_conocimiento}</small>
                      <span className="copies">{b.copias_disponibles} de {b.copias_totales} ejemplares disponibles</span>
                    </div>
                    <Button asChild variant="secondary" className="soft-button">
                      <Link to="/libro/$libroId" params={{ libroId: String(b.libro_id) }}>Ver libro <ArrowRight /></Link>
                    </Button>
                  </article>
                ))}
              </div>
            )}
            {total > 0 && (
              <div className="pager">
                <span>Mostrando {from}–{to} de {total} libros</span>
                <div>
                  {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={n === page ? "active" : ""}
                      aria-current={n === page ? "page" : undefined}
                      onClick={() => void navigate({ to: ".", search: (p) => ({ ...p, page: n > 1 ? n : undefined }) })}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </LibraryShell>
  );
}
