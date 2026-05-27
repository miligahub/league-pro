import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminTopbar } from "@/components/admin/AdminShell";
import { matches, teams, scorers, standings, computeStanding } from "@/lib/mock-data";
import { MatchCard } from "@/components/league/MatchCard";

export const Route = createFileRoute("/admin/dashboard")({
  component: Dashboard,
});

function Dashboard() {
  const upcoming = matches.filter((m) => m.status === "scheduled").slice(0, 2);
  const totalGoals = standings.map(computeStanding).reduce((a, b) => a + b.gf, 0);

  const stats = [
    { label: "Equipos", value: teams.length, trend: "+2 este mes" },
    { label: "Jugadores activos", value: 176, trend: "+12 esta jornada" },
    { label: "Partidos jugados", value: 28, trend: "70% del torneo" },
    { label: "Goles anotados", value: totalGoals, trend: `Promedio ${(totalGoals/28).toFixed(1)} por partido` },
  ];

  return (
    <>
      <AdminTopbar title="Dashboard" />
      <main className="p-4 md:p-6 space-y-6">
        <div>
          <h2 className="font-display text-2xl font-semibold">Buen día, organizador 👋</h2>
          <p className="text-sm text-muted-foreground mt-1">Esto está pasando hoy en tu liga.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground uppercase tracking-wider">{s.label}</div>
              <div className="mt-2 font-display text-3xl font-semibold tabular">{s.value}</div>
              <div className="mt-1 text-[11px] text-primary">{s.trend}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Section title="Próximos partidos" action={{ to: "/admin/partidos", label: "Gestionar" }}>
              <div className="grid sm:grid-cols-2 gap-3">
                {upcoming.map((m) => <MatchCard key={m.id} match={m} slug="liga-norte" />)}
              </div>
            </Section>

            <Section title="Acciones rápidas">
              <div className="grid sm:grid-cols-3 gap-3">
                <QuickAction label="Registrar resultado" desc="Captura marcadores y eventos." />
                <QuickAction label="Nueva jornada" desc="Programa partidos en bloque." />
                <QuickAction label="Agregar jugador" desc="Inscribe a la plantilla." />
              </div>
            </Section>
          </div>

          <div className="space-y-6">
            <Section title="Top goleadores" action={{ to: "/admin/jugadores", label: "Ver todos" }}>
              <div className="rounded-xl border border-border bg-card divide-y divide-border/60">
                {scorers.slice(0, 5).map((s, i) => (
                  <div key={s.id} className="flex items-center gap-3 px-4 py-3">
                    <span className="w-4 text-xs text-muted-foreground tabular">{i + 1}</span>
                    <div className="flex-1 text-sm font-medium truncate">{s.name}</div>
                    <div className="font-display font-semibold text-primary tabular">{s.goals}</div>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        </div>
      </main>
    </>
  );
}

function Section({ title, action, children }: { title: string; action?: { to: any; label: string }; children: React.ReactNode }) {
  return (
    <section>
      <div className="flex items-end justify-between mb-3">
        <h3 className="font-display font-semibold">{title}</h3>
        {action && <Link to={action.to} className="text-xs text-muted-foreground hover:text-primary">{action.label} →</Link>}
      </div>
      {children}
    </section>
  );
}

function QuickAction({ label, desc }: { label: string; desc: string }) {
  return (
    <button className="text-left rounded-xl border border-border bg-card p-4 hover:border-primary/40 hover:bg-surface-elevated transition group">
      <div className="font-medium text-sm group-hover:text-primary transition">{label}</div>
      <div className="text-xs text-muted-foreground mt-1">{desc}</div>
    </button>
  );
}
