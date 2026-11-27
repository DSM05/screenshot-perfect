import { BookOpen } from "lucide-react";
import { LibraryShell } from "@/components/library-shell";
export type Account = {
  nombre: string;
  correo_institucional: string;
  telefono: string | null;
  rol: string;
};
export function AccountHome({ account }: { account: Account }) {
  return (
    <LibraryShell role={account.rol}>
      <main className="account-main">
        <div className="eyebrow">
          {account.rol === "administrador" ? "ADMINISTRACIÓN" : "MI ESPACIO"}
        </div>
        <section className="welcome-band">
          <h1>
            {account.rol === "administrador"
              ? "Una biblioteca en buenas manos."
              : `Hola, ${account.nombre}`}
          </h1>
          <p>
            {account.rol === "administrador"
              ? "Gestiona las lecturas, acompaña a tu comunidad."
              : "Todo listo para seguir aprendiendo."}
          </p>
        </section>
        <dl className="account-details">
          <div>
            <dt>NOMBRE</dt>
            <dd>{account.nombre}</dd>
          </div>
          <div>
            <dt>CORREO INSTITUCIONAL</dt>
            <dd>{account.correo_institucional}</dd>
          </div>
          <div>
            <dt>TELÉFONO</dt>
            <dd>{account.telefono || "No registrado"}</dd>
          </div>
        </dl>
        <section className="empty-state">
          <BookOpen />
          <h2>Aún no hay libros en el catálogo</h2>
          <p>Conocimiento que te acompaña.</p>
        </section>
      </main>
    </LibraryShell>
  );
}
