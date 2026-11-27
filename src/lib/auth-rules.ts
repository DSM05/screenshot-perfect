import { z } from "zod";
export const registrationSchema = z.object({
  nombre: z.string().trim().min(2, "Escribe tu nombre completo"),
  correo: z.email("Escribe un correo válido"),
  password: z.string().min(8, "Usa al menos 8 caracteres"),
});
export function roleDestination(role: string) {
  return role === "administrador" ? "/administracion" : "/inicio";
}
