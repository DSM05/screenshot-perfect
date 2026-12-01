import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
export function LibraryError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <main className="page-main empty-state">
      <h1>No pudimos cargar esta página</h1>
      <p>Intenta de nuevo en unos momentos.</p>
      <Button
        onClick={async () => {
          await router.invalidate();
          reset();
        }}
      >
        Intentar de nuevo
      </Button>
    </main>
  );
}
export function LibraryNotFound() {
  return (
    <main className="page-main empty-state">
      <h1>No encontramos este libro</h1>
      <Button asChild variant="outline">
        <Link to="/catalogo">Volver al catálogo</Link>
      </Button>
    </main>
  );
}
