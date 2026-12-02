import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LibraryShell } from "@/components/library-shell";
import { supabase } from "@/integrations/supabase/client";
import { registrationSchema } from "@/lib/auth-rules";
function PasswordField({
  id,
  placeholder,
  signup = false,
}: {
  id: string;
  placeholder: string;
  signup?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>Contraseña</label>
      <div className="password-field">
        <Input
          id={id}
          name="password"
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          required
          minLength={signup ? 8 : 1}
          autoComplete={signup ? "new-password" : "current-password"}
        />
        <Button
          className="password-toggle"
          variant="ghost"
          size="icon"
          type="button"
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </Button>
      </div>
      {signup && (
        <p className="field-hint">Usa al menos 8 caracteres y evita contraseñas comunes o fáciles de adivinar.</p>
      )}
    </div>
  );
}
export function AuthScreen() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState<"login" | "signup" | null>(null);
  const [loginError, setLoginError] = useState("");
  const [signupError, setSignupError] = useState("");
  const [help, setHelp] = useState(false);
  async function finish() {
    const { data, error } = await supabase.rpc("mi_cuenta");
    if (error || !data?.[0]) throw new Error("No pudimos cargar tu cuenta. Inténtalo de nuevo.");
    const profile = data[0];
    if (!profile.activo) {
      await supabase.auth.signOut();
      throw new Error("Tu cuenta está inactiva. Acude al módulo de atención.");
    }
    await navigate({
      to: profile.rol === "administrador" ? "/administracion" : "/inicio",
      replace: true,
    });
  }
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoginError("");
    setBusy("login");
    const form = new FormData(e.currentTarget);
    try {
      const correo = String(form.get("correo") ?? "").trim();
      const { data: exists, error: check } = await supabase.rpc("correo_registrado", { correo });
      if (check) throw new Error("No pudimos comprobar tu cuenta. Inténtalo de nuevo.");
      if (!exists)
        throw new Error("Este correo no está registrado. Crea una cuenta para continuar.");
      const { error } = await supabase.auth.signInWithPassword({
        email: correo,
        password: String(form.get("password") ?? ""),
      });
      if (error)
        throw new Error(
          error.code === "invalid_credentials"
            ? "Contraseña incorrecta."
            : "No pudimos iniciar sesión. Inténtalo de nuevo.",
        );
      await finish();
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : "No pudimos iniciar sesión.");
    } finally {
      setBusy(null);
    }
  }
  async function signup(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSignupError("");
    setBusy("signup");
    const form = new FormData(e.currentTarget);
    try {
      const parsed = registrationSchema.safeParse({
        nombre: form.get("nombre"),
        correo: String(form.get("correo") ?? "").trim(),
        password: form.get("password"),
      });
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Revisa tus datos.");
      const values = parsed.data;
      const { data: exists, error: check } = await supabase.rpc("correo_registrado", {
        correo: values.correo,
      });
      if (check) throw new Error("No pudimos comprobar tus datos. Inténtalo de nuevo.");
      if (exists) throw new Error("Este correo ya está registrado");
      const { data, error } = await supabase.auth.signUp({
        email: values.correo,
        password: values.password,
        options: {
          emailRedirectTo: window.location.origin,
          data: { nombre: values.nombre, correo_institucional: values.correo },
        },
      });
      if (error)
        throw new Error(
          error.code === "weak_password"
            ? "Esta contraseña es demasiado común o fácil de adivinar. Elige otra más segura e inténtalo de nuevo."
            : error.message.includes("already")
              ? "Este correo ya está registrado"
              : "No pudimos crear tu cuenta. Revisa tus datos e inténtalo de nuevo.",
        );
      if (!data.session)
        throw new Error("Tu cuenta fue creada, pero no se pudo iniciar sesión automáticamente.");
      await finish();
    } catch (error) {
      setSignupError(error instanceof Error ? error.message : "No pudimos crear tu cuenta.");
    } finally {
      setBusy(null);
    }
  }
  return (
    <LibraryShell>
      <main className="auth-main">
        <div className="eyebrow">BIBLIOTECA UNIVERSITARIA</div>
        <h1 className="auth-heading">Tu biblioteca, en un solo lugar.</h1>
        <p className="intro">Inicia sesión o crea tu cuenta con tu correo institucional.</p>
        <div className="auth-grid">
          <form className="auth-panel" onSubmit={login}>
            <h2>Iniciar sesión</h2>
            <p className="panel-description">Continúa con tus lecturas y préstamos.</p>
            <div className="auth-fields">
              <div className="field">
                <label htmlFor="login-email">Correo institucional</label>
                <Input
                  id="login-email"
                  name="correo"
                  type="email"
                  placeholder="tu.correo@universidad.edu"
                  required
                  autoComplete="email"
                />
              </div>
              <PasswordField id="login-password" placeholder="Ingresa tu contraseña" />
            </div>
            <Button
              className="forgot-button"
              variant="link"
              type="button"
              onClick={() => setHelp(!help)}
            >
              ¿Olvidaste tu contraseña?
            </Button>
            {help && (
              <p role="status" className="form-message info">
                Acude al módulo de atención de la biblioteca.
              </p>
            )}
            {loginError && (
              <p role="alert" className="form-message">
                {loginError}
              </p>
            )}
            <Button className="auth-submit" type="submit" disabled={busy !== null}>
              {busy === "login" ? <LoaderCircle className="animate-spin" /> : null}
              {busy === "login" ? "Ingresando…" : "Ingresar"}
              <ArrowRight />
            </Button>
            <div className="admin-note">
              <div className="eyebrow">ACCESO DE ADMINISTRADORES</div>
              <p>
                Utiliza las credenciales asignadas por la biblioteca.
                <br />
                El acceso se mostrará según tu tipo de cuenta.
              </p>
            </div>
          </form>
          <form className="auth-panel" onSubmit={signup}>
            <h2>Crear una cuenta</h2>
            <p className="panel-description">Regístrate para solicitar y consultar libros.</p>
            <div className="auth-fields">
              <div className="field">
                <label htmlFor="signup-name">Nombre completo</label>
                <Input
                  id="signup-name"
                  name="nombre"
                  placeholder="Escribe tu nombre y apellidos"
                  autoComplete="name"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="signup-email">Correo institucional</label>
                <Input
                  id="signup-email"
                  name="correo"
                  type="email"
                  placeholder="tu.correo@universidad.edu"
                  autoComplete="email"
                  required
                />
              </div>
              <PasswordField id="signup-password" placeholder="Crea una contraseña" signup />
            </div>
            {signupError && (
              <p role="alert" className="form-message">
                {signupError}
              </p>
            )}
            <Button className="auth-submit" type="submit" disabled={busy !== null}>
              {busy === "signup" && <LoaderCircle className="animate-spin" />}
              {busy === "signup" ? "Creando cuenta…" : "Crear cuenta"}
            </Button>
            <p className="registration-note">El registro crea una cuenta de estudiante.</p>
          </form>
        </div>
        <p className="help-note">¿Necesitas ayuda? Acude al módulo de atención de la biblioteca.</p>
      </main>
    </LibraryShell>
  );
}
