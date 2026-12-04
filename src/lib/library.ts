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
  if (left < 0)
    return { label: `Vencido · ${-left} ${-left === 1 ? "día" : "días"}`, tone: "danger" as const };
  if (left <= 3) return { label: "Por vencer", tone: "warning" as const };
  return { label: "En plazo", tone: "ok" as const };
}
export function formatDate(date: string | null) {
  if (!date) return "—";
  return new Date(date.includes("T") ? date : `${date.slice(0, 10)}T12:00:00`)
    .toLocaleDateString("es-PA", { day: "numeric", month: "short", year: "numeric", ...(date.includes("T") ? { timeZone: "America/Panama" } : {}) })
    .replace(".", "");
}
export function cleanSearch(text: string) {
  return text.replace(/[,()%*\\".]/g, " ").trim();
}
export type BookAction = "prestado" | "pendiente" | "limite" | "agotado" | "solicitar";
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

export function rankBooks<T extends { titulo: string; autor: string }>(books: T[], q: string): T[] {
  const normalize = (s: string) =>
    s
      .toLocaleLowerCase("es")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const term = normalize(q);
  const score = (b: T) =>
    term
      ? normalize(b.titulo) === term
        ? 4
        : normalize(b.titulo).startsWith(term)
          ? 3
          : normalize(b.titulo).includes(term)
            ? 2
            : normalize(b.autor).includes(term)
              ? 1
              : 0
      : 0;
  return [...books].sort((a, b) => score(b) - score(a) || a.titulo.localeCompare(b.titulo, "es"));
}

export type CatalogSearch = { q?: string; area?: string; disp?: boolean; page?: number };
export function catalogSearch(s: Record<string, unknown>): CatalogSearch {
  return {
    ...(typeof s["q"] === "string" && s["q"] ? { q: s["q"] } : {}),
    ...(typeof s["area"] === "string" && s["area"] ? { area: s["area"] } : {}),
    ...(s["disp"] === true || s["disp"] === "true" ? { disp: true } : {}),
    ...(Number.isFinite(Number(s["page"])) && Number(s["page"]) > 1
      ? { page: Math.min(100000, Math.floor(Number(s["page"]))) }
      : {}),
  };
}
