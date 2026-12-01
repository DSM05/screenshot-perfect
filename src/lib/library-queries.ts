import { queryOptions } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";
import { cleanSearch, rankBooks } from "@/lib/library";
import { supabase } from "@/integrations/supabase/client";
export type Book = {
  libro_id: number;
  titulo: string;
  autor: string;
  editorial: string | null;
  edicion: string | null;
  anio: number | null;
  area_conocimiento: string;
  idioma: string | null;
  descripcion: string | null;
  portada_url: string | null;
  copias_totales: number;
  copias_disponibles: number;
};
const bookColumns =
  "libro_id,titulo,autor,editorial,edicion,anio,area_conocimiento,idioma,descripcion,portada_url,copias_totales,copias_disponibles";
export type Loan = {
  prestamo_id: number;
  libro_id: number;
  estado: string;
  fecha_prestamo: string | null;
  fecha_limite: string | null;
  fecha_devolucion: string | null;
  vencido: boolean;
  dias_atraso: number;
  libro: Pick<Book, "titulo" | "autor"> | null;
};
export const myLoansQuery = (usuarioId: string) =>
  queryOptions({
    queryKey: ["mis-prestamos", usuarioId],
    queryFn: async (): Promise<Loan[]> => {
      const { data, error } = await supabase
        .from("prestamos_detalle")
        .select(
          "prestamo_id,libro_id,estado,fecha_prestamo,fecha_limite,fecha_devolucion,vencido,dias_atraso",
        )
        .eq("usuario_id", usuarioId)
        .order("fecha_solicitud", { ascending: false });
      if (error) throw error;
      const valid = data.filter(
        (p): p is typeof p & { libro_id: number; prestamo_id: number; estado: string } =>
          p.libro_id !== null && p.prestamo_id !== null && p.estado !== null,
      );
      const ids = [...new Set(valid.map((p) => p.libro_id))];
      const books = new Map<number, Pick<Book, "titulo" | "autor">>();
      if (ids.length) {
        const { data: rows, error: e } = await supabase
          .from("libros")
          .select("libro_id,titulo,autor")
          .in("libro_id", ids);
        if (e) throw e;
        rows.forEach((b) => books.set(b.libro_id, b));
      }
      return valid.map((p) => ({
        prestamo_id: p.prestamo_id,
        libro_id: p.libro_id,
        estado: p.estado,
        fecha_prestamo: p.fecha_prestamo,
        fecha_limite: p.fecha_limite,
        fecha_devolucion: p.fecha_devolucion,
        vencido: !!p.vencido,
        dias_atraso: p.dias_atraso ?? 0,
        libro: books.get(p.libro_id) ?? null,
      }));
    },
  });
export const recommendedQuery = queryOptions({
  queryKey: ["libros", "recomendados"],
  queryFn: async (): Promise<Book[]> => {
    const { data, error } = await supabase
      .from("libros")
      .select(bookColumns)
      .gt("copias_disponibles", 0)
      .order("libro_id", { ascending: false })
      .limit(3);
    if (error) throw error;
    return data;
  },
});
export const areasQuery = queryOptions({
  queryKey: ["libros", "areas"],
  queryFn: async () => {
    const { data, error } = await supabase.from("libros").select("area_conocimiento");
    if (error) throw error;
    return [...new Set(data.map((d) => d.area_conocimiento))].sort((a, b) =>
      a.localeCompare(b, "es"),
    );
  },
});
export const catalogQuery = (
  q: string,
  area: string,
  disponibles: boolean,
  page: number,
  size: number,
) =>
  queryOptions({
    queryKey: ["libros", "catalogo", q, area, disponibles, page, size],
    queryFn: async () => {
      // Fetch matching rows in batches so relevance ordering precedes pagination.
      const matches: Book[] = [];
      const term = cleanSearch(q);
      for (let offset = 0; ; offset += 500) {
        let query = supabase.from("libros").select(bookColumns);
        if (term) {
          const t = `%${term}%`;
          query = query.or(
            `titulo.ilike.${t},autor.ilike.${t},descripcion.ilike.${t},area_conocimiento.ilike.${t},editorial.ilike.${t}`,
          );
        }
        if (area) query = query.eq("area_conocimiento", area);
        if (disponibles) query = query.gt("copias_disponibles", 0);
        const { data, error } = await query.order("libro_id").range(offset, offset + 499);
        if (error) throw error;
        matches.push(...data);
        if (data.length < 500) break;
      }
      const ranked = rankBooks(matches, term);
      const total = ranked.length;
      const currentPage = Math.min(page, Math.max(1, Math.ceil(total / size)));
      return {
        books: ranked.slice((currentPage - 1) * size, currentPage * size),
        total,
        currentPage,
      };
    },
  });
export const bookQuery = (libroId: number) =>
  queryOptions({
    queryKey: ["libros", "ficha", libroId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("libros")
        .select(bookColumns)
        .eq("libro_id", libroId)
        .maybeSingle();
      if (error) throw error;
      if (!data) throw notFound();
      return data;
    },
  });
