import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { LibraryShell } from "@/components/library-shell";
import { myLoansQuery } from "@/lib/library-queries";
import { formatDate, loanStatus, panamaToday } from "@/lib/library";
import { LibraryError, LibraryNotFound } from "@/components/library-feedback";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_authenticated/perfil")({
  head: () => pageHead("Mi perfil", "Tu información y tus lecturas."),
  beforeLoad: ({ context }) => {
    if (context.account.rol === "administrador") throw redirect({ to: "/administracion" });
  },
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(myLoansQuery(context.account.usuario_id)),
  errorComponent: LibraryError,
  notFoundComponent: LibraryNotFound,
  component: Profile,
});
const two = (n: number) => String(n).padStart(2, "0");
function Profile() {
  const { account } = Route.useRouteContext();
  const loans = useSuspenseQuery(myLoansQuery(account.usuario_id));
  const today = panamaToday();
  const all = loans.data ?? [];
  const active = all.filter((l) => l.estado === "activo");
  const pending = all.filter((l) => l.estado === "solicitado");
  const returned = all.filter((l) => l.estado === "devuelto");
  const overdue = active.filter((l) => l.vencido);
  return (
    <LibraryShell role={account.rol} name={account.nombre}>
      <main className="page-main">
        <div className="eyebrow">MI ESPACIO</div>
        <h1 className="page-title">Mi perfil</h1>
        <p className="page-intro">Tu información y tus lecturas, en un solo lugar.</p>
        <div className="profile-layout">
          <div>
            <aside className="panel profile-card">
              <span className="mini-label">CUENTA UNIVERSITARIA</span>
              <h2>{account.nombre}</h2>
              <span className="chip">Cuenta activa</span>
              <dl>
                <dt>TELÉFONO DE CONTACTO</dt>
                <dd>{account.telefono || "No registrado"}</dd>
                <dt>CORREO INSTITUCIONAL</dt>
                <dd>{account.correo_institucional}</dd>
              </dl>
              <p className="muted-small">
                ¿Necesitas actualizar tus datos?
                <br />
                Acude al módulo de atención.
              </p>
            </aside>
            <Link to="/catalogo" className="text-link explore">
              Explorar más libros <ArrowRight />
            </Link>
          </div>
          <div className="profile-main">
            <div className="profile-stats">
              <div className="stat-card soft">
                <strong>{two(active.length)}</strong>
                <span>Préstamos activos</span>
              </div>
              <div className="stat-card">
                <strong>{two(pending.length)}</strong>
                <span>Reservas pendientes</span>
              </div>
              <div className="stat-card">
                <strong>{two(returned.length)}</strong>
                <span>Libros leídos</span>
              </div>
            </div>
            <section className="panel">
              <h2>Mis préstamos</h2>
              <p className="muted-small">Puedes tener hasta 3 libros al mismo tiempo.</p>
              <div className="table-scroll">
                <table className="loan-table">
                  <thead>
                    <tr>
                      <th>LIBRO</th>
                      <th>DEVOLUCIÓN</th>
                      <th>ESTADO</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...active, ...pending].map((l) => {
                      const s =
                        l.estado === "activo" && l.fecha_limite
                          ? loanStatus(l.fecha_limite, today)
                          : { label: "Solicitud pendiente", tone: "pending" };
                      return (
                        <tr key={l.prestamo_id}>
                          <td>
                            <Link to="/libro/$libroId" params={{ libroId: String(l.libro_id) }}>
                              <strong>{l.libro?.titulo || "Libro no disponible"}</strong>
                            </Link>
                            <small>{l.libro?.autor}</small>
                          </td>
                          <td>
                            {l.estado === "activo" ? formatDate(l.fecha_limite) : "Por confirmar"}
                          </td>
                          <td>
                            <span className={`status ${s.tone}`}>{s.label}</span>
                          </td>
                        </tr>
                      );
                    })}
                    {active.length + pending.length === 0 && (
                      <tr>
                        <td colSpan={3} className="table-empty">
                          No tienes préstamos ni solicitudes en curso.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
            {overdue.length > 0 ? (
              <section className="message-card alert">
                <h2>
                  Tienes{" "}
                  {overdue.length === 1 ? "un libro vencido" : `${overdue.length} libros vencidos`}.
                </h2>
                <p>Devuélvelo en el mostrador lo antes posible para seguir solicitando libros.</p>
              </section>
            ) : (
              <section className="message-card">
                <h2>Sigue aprendiendo, sin pendientes.</h2>
                <p>
                  Devuelve tus libros en el mostrador antes de la fecha indicada.
                  <br />
                  Si necesitas ayuda, consulta al personal de la biblioteca.
                </p>
              </section>
            )}
            <section className="panel">
              <h2>Historial de lecturas</h2>
              <p className="muted-small">Libros que ya devolviste.</p>
              <div className="table-scroll">
                <table className="loan-table">
                  <thead>
                    <tr>
                      <th>LIBRO</th>
                      <th>PRÉSTAMO</th>
                      <th>DEVOLUCIÓN</th>
                    </tr>
                  </thead>
                  <tbody>
                    {returned.map((l) => (
                      <tr key={l.prestamo_id}>
                        <td>
                          <Link to="/libro/$libroId" params={{ libroId: String(l.libro_id) }}>
                            <strong>{l.libro?.titulo || "Libro no disponible"}</strong>
                          </Link>
                          <small>{l.libro?.autor}</small>
                        </td>
                        <td>{formatDate(l.fecha_prestamo)}</td>
                        <td>{formatDate(l.fecha_devolucion)}</td>
                      </tr>
                    ))}
                    {returned.length === 0 && (
                      <tr>
                        <td colSpan={3} className="table-empty">
                          Aún no has devuelto libros.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      </main>
    </LibraryShell>
  );
}
