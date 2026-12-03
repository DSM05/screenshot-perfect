import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { adminUsersQuery } from "@/lib/admin-queries";
import { adminSearch } from "@/lib/admin-rules";
import { AdminPager, SearchForm } from "@/components/admin-shared";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_authenticated/administracion/usuarios")({
  head: () => pageHead("Usuarios de administración", "Consulta de usuarios y préstamos de la Biblioteca UTP-CRPO."),
  validateSearch: adminSearch,
  loaderDeps: ({ search }) => ({ q: search.q ?? "", page: search.page ?? 1 }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(adminUsersQuery(deps.q, deps.page)),
  component: Users,
});
function Users() {
  const search = Route.useSearch(); const navigate = Route.useNavigate(); const page = search.page ?? 1;
  const data = useSuspenseQuery(adminUsersQuery(search.q ?? "", page)).data;
  return <><div className="eyebrow">COMUNIDAD UNIVERSITARIA</div><h1 className="page-title">Usuarios</h1><p className="page-intro">Consulta sus datos y da seguimiento a sus lecturas.</p><SearchForm initial={search.q ?? ""} placeholder="Buscar por nombre o correo" onSearch={q => { void navigate({ search: q ? { q } : {} }); }} /><div className="table-scroll"><table className="loan-table admin-table"><thead><tr><th>NOMBRE</th><th>CORREO INSTITUCIONAL</th><th>PRÉSTAMOS ACTIVOS</th><th>ESTADO</th><th>ACCIÓN</th></tr></thead><tbody>{data.rows.map(u => <tr key={u.usuario_id}><td><strong>{u.nombre}</strong></td><td>{u.correo_institucional}</td><td>{u.active}</td><td>{u.overdue ? <span className="status danger">{u.overdue} vencidos</span> : <span className="status">{u.activo ? "Cuenta activa" : "Cuenta inactiva"}</span>}</td><td><Link to="/administracion/usuarios/$usuarioId" params={{ usuarioId: u.usuario_id }} className="text-link">Ver usuario <ArrowRight /></Link></td></tr>)}{!data.total && <tr><td colSpan={5} className="table-empty">No se encontraron usuarios.</td></tr>}</tbody></table></div><AdminPager page={page} total={data.total} size={10} onPage={p => { void navigate({ search: { ...search, page: p } }); }} /></>;
}