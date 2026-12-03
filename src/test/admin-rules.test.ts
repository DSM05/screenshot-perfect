import { describe, it, expect } from "vitest";
import { coverValid, inventoryValid, profileEditSchema } from "@/lib/admin-rules";
describe("Reglas de administración", () => {
  it("no reduce el total por debajo de los ejemplares prestados", () => {
    expect(inventoryValid(1, 2)).toBe(false);
    expect(inventoryValid(2, 2)).toBe(true);
  });
  it("requiere cantidades enteras no negativas", () => {
    expect(inventoryValid(-1, 0)).toBe(false);
    expect(inventoryValid(1.5, 0)).toBe(false);
    expect(inventoryValid(0, 0)).toBe(true);
  });
  it("acepta únicamente portadas JPG o PNG", () => {
    expect(coverValid({ type: "image/jpeg", size: 100 })).toBe(true);
    expect(coverValid({ type: "image/png", size: 100 })).toBe(true);
    expect(coverValid({ type: "image/gif", size: 100 })).toBe(false);
  });
  it("limita las portadas a 5 MB", () => {
    expect(coverValid({ type: "image/png", size: 5 * 1024 * 1024 })).toBe(true);
    expect(coverValid({ type: "image/png", size: 5 * 1024 * 1024 + 1 })).toBe(false);
  });
  it("los datos editables no incluyen privilegios", () => {
    const data = profileEditSchema.parse({ usuario_id: "040c7941-c74a-4ee5-9cce-5d14c54bf4ab", nombre: "Ana Pérez", correo_institucional: "ana@example.com", telefono: null, rol: "administrador" });
    expect("rol" in data).toBe(false);
  });
});