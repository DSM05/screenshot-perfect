import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Search, Check, X, Bell, RotateCcw, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { adminBookQuery, adminUserLoansQuery, type AdminLoan } from "@/lib/admin-queries";
import { formatDate, formatId, loanStatus, panamaToday } from "@/lib/library";

export function SearchForm({ initial = "", placeholder, onSearch }: { initial?: string; placeholder: string; onSearch: (q: string) => void }) {
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSearch(String(new FormData(e.currentTarget).get("q") ?? "").trim());
  }
  return <form className="search-bar" onSubmit={submit}><input key={initial} name="q" defaultValue={initial} placeholder={placeholder} aria-label={placeholder} /><Button type="submit"><Search /> Buscar</Button></form>;
}
export function AdminPager({ page, total, size, onPage }: { page: number; total: number; size: number; onPage: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / size));
  return <div className="pager"><span>Mostrando {total ? (page - 1) * size + 1 : 0}–{Math.min(page * size, total)} de {total}</span><div><Button variant="outline" disabled={page <= 1} onClick={() => onPage(page - 1)}><ArrowLeft /> Anterior</Button><span className="page-counter">Página {page} de {pages}</span><Button variant="outline" disabled={page >= pages} onClick={() => onPage(page + 1)}>Siguiente <ArrowRight /></Button></div></div>;
}
export function useAdminMutation<T = void>(action: (input: T) => Promise<unknown>, message: string | ((input: T) => string), onDone?: () => void) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: async (_, input) => {
      toast.success(typeof message === "function" ? message(input) : message);
      await Promise.all([client.invalidateQueries({ queryKey: ["admin"] }), client.invalidateQueries({ queryKey: ["libros"] }), client.invalidateQueries({ queryKey: ["mis-prestamos"] })]);
      onDone?.();
    },
    onError: (error: unknown) => toast.error(error instanceof Error ? error.message : typeof error === "object" && error && "message" in error ? String(error.message) : "No pudimos completar la acción. Inténtalo de nuevo."),
  });
}
export function LoanStatus({ loan }: { loan: AdminLoan }) {
  const status = loan.vencido ? { label: `Vencido · ${loan.dias_atraso ?? 0} días`, tone: "danger" } : loan.fecha_limite ? loanStatus(loan.fecha_limite, panamaToday()) : { label: loan.estado === "rechazado" ? "Rechazado" : loan.estado === "devuelto" ? "Devuelto" : "Libro pedido", tone: "pending" };
  return <span className={`status ${status.tone}`}>{status.label}</span>;
}
export function useReminder() {
  return useAdminMutation(async (loans: AdminLoan[]) => {
    await Promise.all(loans.map(async l => {
      if (l.prestamo_id === null) throw new Error("Préstamo no encontrado");
      const { error } = await supabase.rpc("recordar_prestamo", { prestamo: l.prestamo_id });
      if (error) throw error;
    }));
  }, (loans) => `Recordatorio simulado registrado para ${loans[0]?.usuario?.correo_institucional ?? "el usuario"}. No se envió un correo real.`);
}
export function LoanActions({ loan, onReview }: { loan: AdminLoan; onReview: (loan: AdminLoan) => void }) {
  const [confirm, setConfirm] = useState(false);
  const reminder = useReminder();
  const returned = useAdminMutation(async () => {
    if (loan.prestamo_id === null) throw new Error("Préstamo no encontrado");
    const { error } = await supabase.rpc("devolver_libro", { prestamo: loan.prestamo_id });
    if (error) throw error;
  }, "Devolución registrada. El ejemplar vuelve a estar disponible.", () => setConfirm(false));
  if (loan.estado === "solicitado") return <Button size="sm" onClick={() => onReview(loan)}>Revisar solicitud <ArrowRight /></Button>;
  if (loan.estado !== "activo") return null;
  return <div className="row-actions">
    {loan.vencido && <Button variant="secondary" size="sm" disabled={reminder.isPending} onClick={() => reminder.mutate([loan])}><Bell /> Recordar</Button>}
    <Button variant="outline" size="sm" onClick={() => setConfirm(true)}><RotateCcw /> Devolver</Button>
    <Dialog open={confirm} onOpenChange={setConfirm}><DialogContent className="admin-dialog"><DialogTitle>Registrar devolución</DialogTitle><DialogDescription>Confirma que recibiste el ejemplar de «{loan.libro?.titulo}» de {loan.usuario?.nombre}.</DialogDescription><div className="dialog-actions"><Button variant="outline" onClick={() => setConfirm(false)} disabled={returned.isPending}>Cancelar</Button><Button disabled={returned.isPending} onClick={() => returned.mutate()}>{returned.isPending && <LoaderCircle className="animate-spin" />} Confirmar devolución</Button></div></DialogContent></Dialog>
  </div>;
}
export function ReviewDialog({ loan, onClose }: { loan: AdminLoan | null; onClose: () => void }) {
  const [reject, setReject] = useState(false);
  const book = useQuery({ ...adminBookQuery(loan?.libro_id ?? -1), enabled: !!loan });
  const loans = useQuery({ ...adminUserLoansQuery(loan?.usuario_id ?? ""), enabled: !!loan });
  const action = useAdminMutation(async (decision: "aprobar" | "rechazar") => {
    if (loan?.prestamo_id === null || loan?.prestamo_id === undefined) throw new Error("Solicitud no encontrada");
    const { error } = await supabase.rpc(decision === "aprobar" ? "aprobar_solicitud" : "rechazar_solicitud", { prestamo: loan.prestamo_id });
    if (error) throw error;
  }, decision => decision === "aprobar" ? "Solicitud aprobada. Préstamo iniciado por 14 días." : "Solicitud rechazada.", () => { setReject(false); onClose(); });
  const active = loans.data?.rows.filter(l => l.estado === "activo") ?? [];
  const overdue = active.filter(l => l.vencido);
  return <Dialog open={!!loan} onOpenChange={open => { if (!open && !action.isPending) { setReject(false); onClose(); } }}><DialogContent className="admin-dialog"><DialogTitle>Revisar solicitud</DialogTitle><DialogDescription>Solicitud {formatId(loan?.prestamo_id ?? 0)} · {formatDate(loan?.fecha_solicitud ?? null)}</DialogDescription>
    <div className="review-details"><h3>{loan?.libro?.titulo}</h3><p>{loan?.usuario?.nombre}</p><p className="muted-small">{loan?.usuario?.correo_institucional}</p></div>
    {(book.isPending || loans.isPending) ? <p role="status">Consultando disponibilidad y préstamos…</p> : (book.isError || loans.isError) ? <p role="alert">No pudimos comprobar los datos. Cierra e intenta nuevamente.</p> : <>
      <p>{active.length} de 3 préstamos activos · {book.data?.copias_disponibles ?? 0} ejemplares disponibles</p>
      {overdue.length > 0 && <p className="form-message">El usuario tiene {overdue.length} préstamos vencidos. Contacta al usuario antes de autorizar un nuevo préstamo.</p>}
      {(book.data?.copias_disponibles ?? 0) === 0 && <p className="form-message">No hay ejemplares disponibles. No se puede aprobar esta solicitud.</p>}
      {active.length >= 3 && <p className="form-message">El usuario alcanzó el máximo de 3 préstamos.</p>}
      {reject && <p role="alert" className="form-message">¿Confirmas que deseas rechazar esta solicitud?</p>}
      <div className="dialog-actions"><Button variant="outline" disabled={action.isPending} onClick={() => reject ? action.mutate("rechazar") : setReject(true)}><X />{reject ? "Confirmar rechazo" : "Rechazar"}</Button>{reject ? <Button variant="secondary" onClick={() => setReject(false)} disabled={action.isPending}>Cancelar rechazo</Button> : <Button disabled={action.isPending || !book.data?.copias_disponibles || active.length >= 3} onClick={() => action.mutate("aprobar")}><Check /> Aprobar</Button>}</div>
    </>}
  </DialogContent></Dialog>;
}
export function UserLink({ id }: { id: string | null }) {
  return id ? <Link to="/administracion/usuarios/$usuarioId" params={{ usuarioId: id }} className="text-link">Ver usuario <ArrowRight /></Link> : null;
}