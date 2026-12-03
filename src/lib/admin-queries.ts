import { queryOptions } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { cleanSearch } from "@/lib/library";
import type { Tables } from "@/integrations/supabase/types";

export type Profile = Tables<"profiles">;
export type AdminBook = Tables<"libros">;
export type AdminLoan = Tables<"prestamos_detalle"> & {
  libro: Pick<AdminBook, "libro_id" | "titulo" | "autor" | "copias_disponibles" | "copias_totales"> | null;
  usuario: Profile | null;
};
const loanColumns = "*,libro:libros(libro_id,titulo,autor,copias_disponibles,copias_totales),usuario:profiles(*)" as const;

export const adminSummaryQuery = queryOptions({
  queryKey: ["admin", "resumen"],
  queryFn: async () => {
    const { data, error } = await supabase.rpc("resumen_administracion");
    if (error) throw error;
    const row = data[0];
    if (!row) throw new Error("No pudimos cargar el resumen");
    return row;
  },
});
export const adminLoansQuery = (tab = "todas", page = 1, size = 4) => queryOptions({
  queryKey: ["admin", "pendientes", tab, page, size],
  queryFn: async () => {
    let query = supabase.from("prestamos_detalle").select(loanColumns, { count: "exact" });
    if (tab === "pedidos") query = query.eq("estado", "solicitado");
    else if (tab === "vencidos") query = query.eq("vencido", true);
    else query = query.or("estado.eq.solicitado,vencido.eq.true");
    const { data, error, count } = await query.order("dias_atraso", { ascending: false }).order("fecha_solicitud", { ascending: false }).range((page - 1) * size, page * size - 1);
    if (error) throw error;
    return { rows: data as AdminLoan[], total: count ?? 0 };
  },
});
export const adminUserQuery = (id: string) => queryOptions({
  queryKey: ["admin", "usuario", id],
  queryFn: async () => {
    const { data, error } = await supabase.from("profiles").select("*").eq("usuario_id", id).maybeSingle();
    if (error) throw error;
    if (!data) throw notFound();
    return data;
  },
});
export const adminUserLoansQuery = (id: string, page = 1, history = false) => queryOptions({
  queryKey: ["admin", "prestamos-usuario", id, page, history],
  queryFn: async () => {
    let query = supabase.from("prestamos_detalle").select(loanColumns, { count: "exact" }).eq("usuario_id", id);
    query = history ? query.in("estado", ["devuelto", "rechazado"]) : query.in("estado", ["activo", "solicitado"]);
    const { data, error, count } = await query.order("fecha_solicitud", { ascending: false }).range((page - 1) * 10, page * 10 - 1);
    if (error) throw error;
    return { rows: data as AdminLoan[], total: count ?? 0 };
  },
});
export const adminUsersQuery = (q = "", page = 1) => queryOptions({
  queryKey: ["admin", "usuarios", q, page],
  queryFn: async () => {
    let query = supabase.from("profiles").select("*", { count: "exact" });
    const term = cleanSearch(q);
    if (term) query = query.or(`nombre.ilike.%${term}%,correo_institucional.ilike.%${term}%`);
    const { data, error, count } = await query.order("nombre").order("usuario_id").range((page - 1) * 10, page * 10 - 1);
    if (error) throw error;
    const ids = data.map(p => p.usuario_id);
    const totals = new Map<string, { active: number; overdue: number }>();
    if (ids.length) {
      for (let offset = 0; ; offset += 500) {
        const { data: loans, error: e } = await supabase.from("prestamos_detalle").select("usuario_id,vencido").in("usuario_id", ids).eq("estado", "activo").order("prestamo_id").range(offset, offset + 499);
        if (e) throw e;
        for (const l of loans) {
          if (!l.usuario_id) continue;
          const t = totals.get(l.usuario_id) ?? { active: 0, overdue: 0 };
          t.active++; if (l.vencido) t.overdue++;
          totals.set(l.usuario_id, t);
        }
        if (loans.length < 500) break;
      }
    }
    return { rows: data.map(p => ({ ...p, ...(totals.get(p.usuario_id) ?? { active: 0, overdue: 0 }) })), total: count ?? 0 };
  },
});
export const adminBooksQuery = (q = "", page = 1) => queryOptions({
  queryKey: ["admin", "catalogo", q, page],
  queryFn: async () => {
    let query = supabase.from("libros").select("*", { count: "exact" });
    const term = cleanSearch(q);
    if (term) query = query.or(`titulo.ilike.%${term}%,autor.ilike.%${term}%,descripcion.ilike.%${term}%`);
    const { data, error, count } = await query.order("libro_id", { ascending: false }).range((page - 1) * 8, page * 8 - 1);
    if (error) throw error;
    return { rows: data, total: count ?? 0 };
  },
});
export const adminBookQuery = (id: number) => queryOptions({
  queryKey: ["admin", "libro", id],
  queryFn: async () => {
    const { data, error } = await supabase.from("libros").select("*").eq("libro_id", id).maybeSingle();
    if (error) throw error;
    if (!data) throw notFound();
    return data;
  },
});