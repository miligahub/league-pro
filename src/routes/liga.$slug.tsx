import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Logo } from "@/components/brand/Logo";
import { leagueBundleQuery } from "@/lib/league-data";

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
  const { data, isLoading } = useQuery(leagueBundleQuery(slug));

  const league = data?.league;
  const tournament = data?.tournament;
  const initials = (league?.name ?? slug).split(/\s+/).map((w: string) => w[0]).join("").slice(0, 2).toUpperCase();

  if (!isLoading && !league) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md text-center">
          <div className="font-display text-5xl font-semibold text-primary">404</div>
          <h2 className="mt-3 text-xl font-semibold">Liga no encontrada</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            No existe una liga con el identificador <span className="font-mono">{slug}</span>.
          </p>
          <Link to="/" className="mt-6 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition">
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/70 border-b border-border/60">
        <div className="mx-auto max-w-6xl px-4 md:px-6 h-14 flex items-center justify-between gap-4">
          <Logo />
          <Link to="/admin/login" className="text-xs text-muted-foreground hover:text-foreground">Soy organizador</Link>
        </div>
      </header>

      <div className="border-b border-border/60 relative overflow-hidden">
        <div className="absolute inset-0 pitch-grid opacity-30" />
        <div className="absolute -top-20 left-1/3 h-[300px] w-[500px] rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="relative mx-auto max-w-6xl px-4 md:px-6 py-8 md:py-10">
          <div className="flex items-center gap-4">
            <div
              className="h-16 w-16 rounded-xl bg-primary/15 ring-1 ring-primary/30 flex items-center justify-center font-display font-bold text-2xl text-primary"
              style={league?.primary_color ? { background: `color-mix(in oklab, ${league.primary_color} 22%, transparent)`, color: league.primary_color, borderColor: league.primary_color } : undefined}
            >
              {isLoading ? <span className="opacity-40">··</span> : initials}
            </div>
            <div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">Liga local</div>
              <h1 className="font-display text-2xl md:text-3xl font-semibold mt-0.5">
                {isLoading ? <span className="inline-block h-6 w-48 rounded bg-surface-elevated animate-pulse" /> : league?.name}
              </h1>
              <div className="text-sm text-muted-foreground mt-1">
                {tournament ? `${tournament.name}${tournament.season ? ` · ${tournament.season}` : ""}` : isLoading ? "Cargando torneo..." : "Sin torneo activo"}
              </div>
            </div>
          </div>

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
