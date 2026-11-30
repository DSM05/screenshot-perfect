export const MAX_LIBROS = 3;
export const PAGE_SIZE = 6;
export function formatId(id: number) {
  return String(id).padStart(6, "0");
}
export function panamaToday() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Panama" });
}
function days(a: string, b: string) {
  return Math.round((Date.parse(a) - Date.parse(b)) / 86400000);
}
export function loanStatus(fechaLimite: string, today: string) {
  const left = days(fechaLimite, today);
  if (left < 0) return { label: `Vencido · ${-left} ${-left === 1 ? "día" : "días"}`, tone: "danger" as const };
  if (left <= 3) return { label: "Por vencer", tone: "warning" as const };
  return { label: "En plazo", tone: "ok" as const };
}
export function formatDate(date: string | null) {
  if (!date) return "—";
  return new Date(`${date.slice(0, 10)}T12:00:00`)
    .toLocaleDateString("es-PA", { day: "numeric", month: "short", year: "numeric" })
    .replace(".", "");
}
export function cleanSearch(text: string) {
  return text.replace(/[,()%*\\]/g, " ").trim();
}
export type BookAction =
  | "prestado"
  | "pendiente"
  | "limite"
  | "agotado"
  | "solicitar";
export function bookAction(input: {
  disponibles: number;
  estadoPropio: string | null;
  abiertos: number;
}): BookAction {
  if (input.estadoPropio === "activo") return "prestado";
  if (input.estadoPropio === "solicitado") return "pendiente";
  if (input.abiertos >= MAX_LIBROS) return "limite";
  if (input.disponibles <= 0) return "agotado";
  return "solicitar";
}
