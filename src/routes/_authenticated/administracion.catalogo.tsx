import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { BookCover } from "@/components/book-cover";
import { SearchForm, AdminPager, useAdminMutation } from "@/components/admin-shared";
import { adminBooksQuery, type AdminBook } from "@/lib/admin-queries";
import { adminSearch } from "@/lib/admin-rules";
import { formatId } from "@/lib/library";
import { pageHead } from "@/lib/page-head";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/_authenticated/administracion/catalogo")({
  head: () => pageHead("Catálogo de administración", "Registro y edición de libros de la Biblioteca UTP-CRPO."),
  validateSearch: adminSearch,
  loaderDeps: ({ search }) => ({ q: search.q ?? "", page: search.page ?? 1 }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(adminBooksQuery(deps.q, deps.page)),
  component: Catalog,
});
function Catalog() {
  const search = Route.useSearch(); const navigate = Route.useNavigate(); const page = search.page ?? 1;
  const data = useSuspenseQuery(adminBooksQuery(search.q ?? "", page)).data;
  const [remove, setRemove] = useState<AdminBook | null>(null);
  const deletion = useAdminMutation(async () => { if (!remove) return; const { error } = await supabase.rpc("eliminar_libro", { libro: remove.libro_id }); if (error) throw error; }, "Libro eliminado del catálogo.", () => setRemove(null));
  return <><div className="eyebrow">GESTIÓN DE LA COLECCIÓN</div><div className="section-title"><h1 className="page-title">Catálogo</h1><Button asChild><Link to="/administracion/registrar-libro"><Plus /> Registrar libro</Link></Button></div><p className="page-intro">La colección de tu biblioteca.</p><SearchForm initial={search.q ?? ""} placeholder="Buscar por título, autor o palabra clave" onSearch={q => { void navigate({ search: q ? { q } : {} }); }} /><p className="muted-small">{data.total} libros registrados{search.q ? ` para «${search.q}»` : ""}</p><div className="result-list">{data.rows.map(b => <article className="result-card admin-book-row" key={b.libro_id}><BookCover url={b.portada_url} title={b.titulo} size="sm" /><div className="result-info"><span className="mini-label">{formatId(b.libro_id)} · {b.area_conocimiento}</span><h3>{b.titulo}</h3><p>{b.autor}</p><span className="copies">{b.copias_disponibles} de {b.copias_totales} ejemplares disponibles</span></div><div className="row-actions"><Button variant="secondary" asChild><Link to="/administracion/libros/$libroId" params={{ libroId: String(b.libro_id) }}><Pencil /> Editar</Link></Button><Button variant="ghost" size="icon" aria-label={`Eliminar ${b.titulo}`} title="Eliminar libro" onClick={() => setRemove(b)}><Trash2 /></Button></div></article>)}</div>{!data.total && <div className="empty-state"><h2>{search.q ? "No se encontraron libros" : "Aún no hay libros en el catálogo"}</h2>{!search.q && <Button asChild><Link to="/administracion/registrar-libro"><Plus /> Registrar el primer libro</Link></Button>}</div>}<AdminPager page={page} total={data.total} size={8} onPage={p => { void navigate({ search: { ...search, page: p } }); }} />
    <Dialog open={!!remove} onOpenChange={open => { if (!open && !deletion.isPending) setRemove(null); }}><DialogContent className="admin-dialog"><DialogTitle>Eliminar libro</DialogTitle><DialogDescription>¿Deseas eliminar «{remove?.titulo}»? Esta acción no se puede deshacer. Los libros con préstamos o solicitudes se conservan para proteger el historial.</DialogDescription><div className="dialog-actions"><Button variant="outline" disabled={deletion.isPending} onClick={() => setRemove(null)}>Cancelar</Button><Button variant="destructive" disabled={deletion.isPending} onClick={() => deletion.mutate()}><Trash2 /> Confirmar eliminación</Button></div></DialogContent></Dialog></>;
}