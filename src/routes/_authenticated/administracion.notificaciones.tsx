import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CheckCheck, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminPager, ReviewDialog, UserLink, LoanStatus, useReminder, useAdminMutation } from "@/components/admin-shared";
import { adminLoansQuery, adminSummaryQuery, type AdminLoan } from "@/lib/admin-queries";
import { adminSearch } from "@/lib/admin-rules";
import { formatDate, panamaToday } from "@/lib/library";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/administracion/notificaciones")({
  head: () => pageHead("Notificaciones de administración", "Solicitudes y devoluciones vencidas de la Biblioteca UTP-CRPO."),
  validateSearch: adminSearch,
  loaderDeps: ({ search }) => ({ tab: search.tab ?? "todas", page: search.page ?? 1 }),
  loader: async ({ context, deps }) => { await Promise.all([context.queryClient.ensureQueryData(adminLoansQuery(deps.tab, deps.page)), context.queryClient.ensureQueryData(adminSummaryQuery)]); },
  component: Notifications,
});
function Notifications() {
  const search = Route.useSearch(); const navigate = Route.useNavigate();
  const tab = search.tab ?? "todas"; const page = search.page ?? 1;
  const data = useSuspenseQuery(adminLoansQuery(tab, page)).data;
  const stats = useSuspenseQuery(adminSummaryQuery).data;
  const [review, setReview] = useState<AdminLoan | null>(null);
  const reminder = useReminder();
  const read = useAdminMutation(async () => { const { error } = await supabase.rpc("marcar_notificaciones_leidas"); if (error) throw error; }, "Notificaciones marcadas como leídas.");
  return <><div className="eyebrow">SEGUIMIENTO DE PRÉSTAMOS</div><div className="section-title"><h1 className="page-title">Notificaciones</h1><Button variant="secondary" disabled={read.isPending || !stats.no_leidas} onClick={() => read.mutate()}><CheckCheck /> Marcar todas como leídas</Button></div><p className="page-intro">Pedidos por revisar y devoluciones que necesitan tu atención.</p>
    <Tabs value={tab} onValueChange={value => { void navigate({ search: value === "pedidos" || value === "vencidos" ? { tab: value } : {} }); }}><TabsList className="notification-tabs"><TabsTrigger value="todas">Todas · {stats.solicitados + stats.vencidos}</TabsTrigger><TabsTrigger value="pedidos">Libros pedidos · {stats.solicitados}</TabsTrigger><TabsTrigger value="vencidos">Vencidos · {stats.vencidos}</TabsTrigger></TabsList></Tabs>
    <section className="notification-list"><div className="section-title"><h2>Pendientes de atención</h2><span className="muted-small">{formatDate(panamaToday())}</span></div>{data.rows.map(l => <article className={`notification-row ${l.vencido ? "overdue" : ""} ${!l.leida_admin ? "unread" : ""}`} key={l.prestamo_id}><div className="notification-info"><h3>{l.libro?.titulo}</h3><p>{l.usuario?.nombre}</p><small>{l.vencido ? `Venció el ${formatDate(l.fecha_limite)}` : `Solicitado el ${formatDate(l.fecha_solicitud)}`} · {l.usuario?.correo_institucional}</small>{l.ultimo_recordatorio && <small>Último recordatorio simulado: {formatDate(l.ultimo_recordatorio)}</small>}{!l.leida_admin && <span className="unread-label">Sin leer</span>}</div><div className="notification-status"><LoanStatus loan={l} /><UserLink id={l.usuario_id} /></div>{l.vencido ? <Button variant="secondary" disabled={reminder.isPending} onClick={() => reminder.mutate([l])}><Bell /> Enviar recordatorio</Button> : <Button onClick={() => setReview(l)}>Revisar solicitud</Button>}</article>)}{!data.total && <div className="empty-state"><Bell /><h2>Sin pendientes</h2><p>No hay notificaciones en esta sección.</p></div>}</section>
    <AdminPager page={page} total={data.total} size={4} onPage={p => { void navigate({ search: { ...search, page: p } }); }} /><ReviewDialog loan={review} onClose={() => setReview(null)} /></>;
}