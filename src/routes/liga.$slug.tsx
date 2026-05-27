import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";
import { league } from "@/lib/mock-data";

export const Route = createFileRoute("/liga/$slug")({
  component: LeagueLayout,
});

const tabs: { to: any; label: string; exact?: boolean }[] = [
  { to: "/liga/$slug", label: "Resumen", exact: true },
  { to: "/liga/$slug/tabla", label: "Tabla" },
  { to: "/liga/$slug/calendario", label: "Calendario" },
  { to: "/liga/$slug/goleadores", label: "Goleadores" },
  { to: "/liga/$slug/equipos", label: "Equipos" },
];

function LeagueLayout() {
  const { slug } = Route.useParams();
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/70 border-b border-border/60">
        <div className="mx-auto max-w-6xl px-4 md:px-6 h-14 flex items-center justify-between gap-4">
          <Logo />
          <Link to="/admin/login" className="text-xs text-muted-foreground hover:text-foreground">Soy organizador</Link>
        </div>
      </header>

      {/* League header */}
      <div className="border-b border-border/60 relative overflow-hidden">
        <div className="absolute inset-0 pitch-grid opacity-30" />
        <div className="absolute -top-20 left-1/3 h-[300px] w-[500px] rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="relative mx-auto max-w-6xl px-4 md:px-6 py-8 md:py-10">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-xl bg-primary/15 ring-1 ring-primary/30 flex items-center justify-center font-display font-bold text-2xl text-primary">
              LN
            </div>
            <div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">{league.city}</div>
              <h1 className="font-display text-2xl md:text-3xl font-semibold mt-0.5">{league.name}</h1>
              <div className="text-sm text-muted-foreground mt-1">{league.season}</div>
            </div>
          </div>

          {/* Tabs */}
          <nav className="mt-8 flex gap-1 -mb-px overflow-x-auto">
            {tabs.map((t) => {
              const url = t.to.replace("$slug", slug);
              const active = t.exact ? path === url : path.startsWith(url);
              return (
                <Link
                  key={t.to}
                  to={t.to}
                  params={{ slug } as any}
                  className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                    active
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-4 md:px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
