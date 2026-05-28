import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useAuth } from "@/hooks/useAuth";

function BackHomeLink({ className = "" }: { className?: string }) {
  // Usamos <a href="/"> en lugar de <Link> a propósito: si el usuario ya está
  // autenticado, el useEffect de AdminLayout redirige /admin/login → /admin/dashboard
  // y eso cancela la navegación del router hacia "/". Una navegación full-page
  // evita esa carrera y siempre lleva al home.
  return (
    <a
      href="/"
      className={`inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors ${className}`}
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      Volver al inicio
    </a>
  );
}


export const Route = createFileRoute("/admin/login")({
  component: Login,
});

function Login() {
  const { signIn } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) {
      setError("Credenciales inválidas. Verifica tu email y contraseña.");
      return;
    }
    router.navigate({ to: "/admin/dashboard" });
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="relative hidden lg:block border-r border-border overflow-hidden">
        <div className="absolute inset-0 pitch-grid opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-transparent" />
        <div className="relative h-full flex flex-col justify-between p-12">
          <div className="flex flex-col gap-3">
            <Logo />
            <BackHomeLink />
          </div>
          <div>
            <div className="font-display text-3xl font-semibold leading-tight max-w-md">
              "Llevamos 4 temporadas. Es la primera vez que mi liga se siente <span className="text-primary">profesional</span>."
            </div>
            <div className="mt-6 text-sm text-muted-foreground">— Organizador, Liga Norte Amateur</div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8 flex items-center justify-between">
            <Logo />
            <BackHomeLink />
          </div>
          <h1 className="font-display text-2xl font-semibold">Entra a tu liga</h1>
          <p className="text-sm text-muted-foreground mt-1">Administra tu temporada en un solo lugar.</p>

          <form className="mt-8 space-y-4" onSubmit={onSubmit}>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full bg-input border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-primary"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Contraseña</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full bg-input border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-primary"
              />
            </div>
            {error && (
              <div className="text-xs text-destructive bg-destructive/10 border border-destructive/30 rounded-md px-3 py-2">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground font-medium py-2.5 rounded-lg hover:opacity-90 transition disabled:opacity-60"
            >
              {loading ? "Entrando…" : "Entrar"}
            </button>
          </form>

          <div className="mt-6 text-xs text-muted-foreground text-center">
            ¿No tienes liga aún? <Link to="/" className="text-primary hover:underline">Crear una</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
