import { z } from "zod";

export const bibliographicSchema = z.object({
  titulo: z.string().trim().min(1, "Escribe el título"),
  autor: z.string().trim().min(1, "Escribe el autor"),
  area_conocimiento: z.string().trim().min(1, "Escribe el área de conocimiento"),
  editorial: z.string().trim().nullable(),
  edicion: z.string().trim().nullable(),
  anio: z.number().int().min(1).max(9999).nullable(),
  idioma: z.string().trim().nullable(),
  isbn: z.string().trim().nullable(),
  descripcion: z.string().trim().nullable(),
});
export const profileEditSchema = z.object({
  usuario_id: z.uuid(),
  nombre: z.string().trim().min(2, "Escribe el nombre completo"),
  correo_institucional: z.email("Escribe un correo válido"),
  telefono: z.string().trim().max(40, "El teléfono es demasiado largo").nullable(),
});
export function inventoryValid(total: number, borrowed: number) {
  return Number.isInteger(total) && total >= 0 && total >= borrowed;
}
export function coverValid(file: { type: string; size: number }) {
  return ["image/jpeg", "image/png"].includes(file.type) && file.size <= 5 * 1024 * 1024;
}
export type AdminSearch = { q?: string; page?: number; tab?: "pedidos" | "vencidos" };
export function adminSearch(s: Record<string, unknown>): AdminSearch {
  const page = Number(s["page"]);
  return {
    ...(typeof s["q"] === "string" && s["q"] ? { q: s["q"] } : {}),
    ...(Number.isFinite(page) && page > 1 ? { page: Math.min(100000, Math.floor(page)) } : {}),
    ...(s["tab"] === "pedidos" || s["tab"] === "vencidos" ? { tab: s["tab"] } : {}),
  };
}