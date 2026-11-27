import { describe, it, expect } from "vitest";
import { registrationSchema, roleDestination } from "@/lib/auth-rules";
describe("Reglas de acceso", () => {
  const account = { nombre: "Ana Pérez", correo: "ana@gmail.com", password: "12345678" };
  it("acepta cualquier correo válido sin matrícula", () => {
    expect(registrationSchema.safeParse(account).success).toBe(true);
  });
  it("requiere al menos 8 caracteres de contraseña", () => {
    expect(registrationSchema.safeParse({ ...account, password: "1234567" }).success).toBe(false);
    expect(registrationSchema.safeParse(account).success).toBe(true);
  });
  it("dirige estudiantes a su inicio", () => {
    expect(roleDestination("estudiante")).toBe("/inicio");
  });
  it("dirige administradores a administración", () => {
    expect(roleDestination("administrador")).toBe("/administracion");
  });
});
