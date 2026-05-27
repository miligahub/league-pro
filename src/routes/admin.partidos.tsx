import { createFileRoute } from "@tanstack/react-router";
import { AdminTopbar } from "@/components/admin/AdminShell";
import { matches } from "@/lib/mock-data";
import { TeamBadge } from "@/components/league/TeamBadge";

export const Route = createFileRoute("/admin/partidos")({
  component: Partidos,
});

function Partidos() {
  return (
    <>
      <AdminTopbar title="Partidos" />
      <main className="p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl font-semibold">Partidos</h2>
            <p className="text-sm text-muted-foreground mt-1">Captura resultados y eventos.</p>
          </div>
          <button className="bg-primary text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg hover:opacity-90 transition">
            + Nuevo partido
          </button>
        </div>
        <div className="rounded-xl border border-border bg-card divide-y divide-border/60">
          {matches.map((m) => {
            const finished = m.status === "finished";
            return (
              <div key={m.id} className="grid grid-cols-[60px_1fr_auto_1fr_auto] items-center gap-4 px-4 py-3 hover:bg-surface-elevated/40 transition">
                <div className="text-xs text-muted-foreground">J{m.jornada}</div>
                <div className="justify-self-end"><TeamBadge team={m.home} size="sm" /></div>
                <div className="font-display font-semibold tabular min-w-[3rem] text-center">
                  {finished ? `${m.homeScore} - ${m.awayScore}` : <span className="text-xs text-muted-foreground">vs</span>}
                </div>
                <div><TeamBadge team={m.away} size="sm" /></div>
                <button className="text-xs text-muted-foreground hover:text-primary px-3 py-1.5 rounded-md border border-border">
                  {finished ? "Editar" : "Capturar"}
                </button>
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}
