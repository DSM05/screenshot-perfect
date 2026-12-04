import { describe, expect, it } from "vitest";
import { bookAction, loanStatus, formatDate } from "@/lib/library";
describe("Reglas de préstamo del estudiante", () => {
  it("marca vencido con los días de atraso", () => {
    expect(loanStatus("2026-11-20", "2026-11-23").label).toBe("Vencido · 3 días");
  });
  it("marca por vencer en los últimos 3 días", () => {
    expect(loanStatus("2026-11-26", "2026-11-23").label).toBe("Por vencer");
    expect(loanStatus("2026-11-30", "2026-11-23").label).toBe("En plazo");
  });
  it("no permite solicitar al llegar a 3 libros", () => {
    expect(bookAction({ disponibles: 2, estadoPropio: null, abiertos: 3 })).toBe("limite");
  });
  it("no permite duplicar una solicitud", () => {
    expect(bookAction({ disponibles: 2, estadoPropio: "solicitado", abiertos: 1 })).toBe("pendiente");
  });
  it("sin ejemplares no se puede solicitar", () => {
    expect(bookAction({ disponibles: 0, estadoPropio: null, abiertos: 0 })).toBe("agotado");
    expect(bookAction({ disponibles: 1, estadoPropio: null, abiertos: 0 })).toBe("solicitar");
  });
  it("muestra las solicitudes con la fecha local de Panamá", () => {
    expect(formatDate("2026-12-04T02:00:00Z")).toBe(formatDate("2026-12-03"));
    expect(formatDate("2026-12-04T06:00:00Z")).toBe(formatDate("2026-12-04"));
  });
});
