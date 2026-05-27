import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";

// Login lives outside the admin shell layout.
export const Route = createFileRoute("/admin/login")({
  component: Login,
});

function Login() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="relative hidden lg:block border-r border-border overflow-hidden">
        <div className="absolute inset-0 pitch-grid opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-transparent" />
        <div className="relative h-full flex flex-col justify-between p-12">
          <Logo />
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
          <div className="lg:hidden mb-8"><Logo /></div>
          <h1 className="font-display text-2xl font-semibold">Entra a tu liga</h1>
          <p className="text-sm text-muted-foreground mt-1">Administra tu temporada en un solo lugar.</p>

          <form className="mt-8 space-y-4" onSubmit={(e) => { e.preventDefault(); window.location.href = "/admin/dashboard"; }}>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Email</label>
              <input type="email" required defaultValue="demo@cancha.app" className="mt-1.5 w-full bg-input border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-primary" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Contraseña</label>
              <input type="password" required defaultValue="demo1234" className="mt-1.5 w-full bg-input border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-primary" />
            </div>
            <button className="w-full bg-primary text-primary-foreground font-medium py-2.5 rounded-lg hover:opacity-90 transition">
              Entrar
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
