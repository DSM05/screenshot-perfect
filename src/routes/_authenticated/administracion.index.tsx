import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchForm, ReviewDialog, UserLink } from "@/components/admin-shared";
import { adminSummaryQuery, adminLoansQuery, adminBooksQuery, adminUsersQuery, type AdminLoan } from "@/lib/admin-queries";
import { adminSearch } from "@/lib/admin-rules";
import { formatDate, panamaToday } from "@/lib/library";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/administracion/")({
  head: () => pageHead("Inicio de administración", "Solicitudes, préstamos y seguimiento de la Biblioteca UTP-CRPO."),
  validateSearch: adminSearch,
  loaderDeps: ({ search }) => ({ q: search.q ?? "" }),
  loader: async ({ context, deps }) => { await Promise.all([context.queryClient.ensureQueryData(adminSummaryQuery), context.queryClient.ensureQueryData(adminLoansQuery("pedidos", 1, 3)), context.queryClient.ensureQueryData(adminBooksQuery(deps.q)), context.queryClient.ensureQueryData(adminUsersQuery(deps.q))]); },
  component: Dashboard,
});
function Dashboard() {
  const search = Route.useSearch(); const navigate = Route.useNavigate();
  const stats = useSuspenseQuery(adminSummaryQuery).data;
  const requests = useSuspenseQuery(adminLoansQuery("pedidos", 1, 3)).data;
  const books = useSuspenseQuery(adminBooksQuery(search.q ?? "")).data;
  const users = useSuspenseQuery(adminUsersQuery(search.q ?? "")).data;
  const [review, setReview] = useState<AdminLoan | null>(null);
  return <>
    <section className="hero-band admin-hero"><div><p className="hero-kicker">PANEL DE ADMINISTRACIÓN</p><h1>Una biblioteca en buenas manos.</h1><p>Gestiona las lecturas, acompaña a tu comunidad.</p><SearchForm initial={search.q ?? ""} placeholder="Buscar por título, nombre o correo" onSearch={q => { void navigate({ search: q ? { q } : {} }); }} /></div><div className="hours"><span>{new Date().toLocaleDateString("es-PA", { weekday: "long", timeZone: "America/Panama" }).toUpperCase()}</span><strong>{formatDate(panamaToday())}</strong><p>Biblioteca UTP-CRPO<br />Servicio de 7:00 a 21:00</p></div></section>
    {search.q && <section className="global-results"><div className="section-title"><h2>Resultados para «{search.q}»</h2><Button variant="ghost" onClick={() => { void navigate({ search: {} }); }}>Limpiar búsqueda</Button></div><div className="admin-columns"><div><h3>Libros · {books.total}</h3>{books.rows.slice(0, 4).map(b => <p key={b.libro_id}><Link to="/administracion/libros/$libroId" params={{ libroId: String(b.libro_id) }} className="text-link">{b.titulo} <ArrowRight /></Link></p>)}{!books.total && <p className="muted-small">No se encontraron libros.</p>}<Link to="/administracion/catalogo" search={{ q: search.q }} className="text-link">Ver todos los libros <ArrowRight /></Link></div><div><h3>Usuarios · {users.total}</h3>{users.rows.slice(0, 4).map(u => <p key={u.usuario_id}><Link to="/administracion/usuarios/$usuarioId" params={{ usuarioId: u.usuario_id }} className="text-link">{u.nombre} <ArrowRight /></Link></p>)}{!users.total && <p className="muted-small">No se encontraron usuarios.</p>}<Link to="/administracion/usuarios" search={{ q: search.q }} className="text-link">Ver todos los usuarios <ArrowRight /></Link></div></div></section>}
    <div className="stats admin-stats">{[{ value: stats.ejemplares, label: "Libros en catálogo", note: "Ejemplares de la colección" }, { value: stats.activos, label: "Préstamos activos", note: `Incluye ${stats.vencidos} vencidos` }, { value: stats.solicitados, label: "Libros pedidos", note: "Pendientes de revisión" }, { value: stats.vencidos, label: "Libros vencidos", note: "Requieren seguimiento" }].map((s,i) => <div key={s.label} className={`stat-card ${i === 3 ? "danger" : ""}`}><strong>{s.value}</strong><b>{s.label}</b><span>{s.note}</span></div>)}</div>
    <div className="admin-columns"><section className="admin-section"><div className="section-title"><h2>Solicitudes recientes</h2><Link to="/administracion/notificaciones" search={{ tab: "pedidos" }}>Ver las {stats.solicitados} <ArrowRight /></Link></div><p className="muted-small">Revisa la disponibilidad antes de autorizar el préstamo.</p><div className="table-scroll"><table className="loan-table admin-table"><thead><tr><th>USUARIO</th><th>LIBRO PEDIDO</th><th>HORA</th><th>ACCIÓN</th></tr></thead><tbody>{requests.rows.map(l => <tr key={l.prestamo_id}><td>{l.usuario?.nombre}<small>{l.usuario?.correo_institucional}</small><UserLink id={l.usuario_id} /></td><td>{l.libro?.titulo}</td><td>{l.fecha_solicitud ? new Date(l.fecha_solicitud).toLocaleTimeString("es-PA", { hour: "2-digit", minute: "2-digit", timeZone: "America/Panama" }) : "—"}</td><td><Button variant="link" onClick={() => setReview(l)}>Revisar <ArrowRight /></Button></td></tr>)}{!requests.total && <tr><td colSpan={4} className="table-empty">Sin solicitudes pendientes.</td></tr>}</tbody></table></div></section><aside className="admin-sidebar"><section className="quick-access"><h2>Accesos rápidos</h2><Button variant="secondary" asChild><Link to="/administracion/registrar-libro"><Plus /> Registrar un libro</Link></Button><Button variant="link" asChild><Link to="/administracion/usuarios"><Users /> Consultar usuarios</Link></Button></section><section className="follow-up"><h2>Devoluciones pendientes</h2><p>{stats.vencidos ? `${stats.vencidos} libros vencidos necesitan atención. Envía un recordatorio a sus lectores.` : "Sin devoluciones vencidas. La biblioteca está al día."}</p><Link to="/administracion/notificaciones" search={{ tab: "vencidos" }} className="text-link">Ver notificaciones <ArrowRight /></Link></section></aside></div>
    <ReviewDialog loan={review} onClose={() => setReview(null)} />
  </>;
}