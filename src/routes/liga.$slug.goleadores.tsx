import { createFileRoute } from "@tanstack/react-router";
import { scorers } from "@/lib/mock-data";
import { TeamBadge } from "@/components/league/TeamBadge";

export const Route = createFileRoute("/liga/$slug/goleadores")({
  component: Goleadores,
});

function Goleadores() {
  const rows = [...scorers].sort((a, b) => b.goals - a.goals);
  return (
    <div>
      <h2 className="font-display text-2xl font-semibold mb-2">Goleadores</h2>
      <p className="text-sm text-muted-foreground mb-6">Tabla de máximos anotadores del torneo.</p>
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <table className="w-full text-sm tabular">
          <thead>
            <tr className="text-muted-foreground border-b border-border bg-surface-elevated/50">
              <th className="text-left font-medium py-3 pl-4 pr-2 w-8">#</th>
              <th className="text-left font-medium py-3 px-2">Jugador</th>
              <th className="text-left font-medium py-3 px-2">Equipo</th>
              <th className="text-center font-medium py-3 px-2 w-16">PJ</th>
              <th className="text-center font-medium py-3 pl-2 pr-4 w-16 text-primary">Goles</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s, i) => (
              <tr key={s.id} className="border-b border-border/60 last:border-0 hover:bg-surface-elevated/60 transition">
                <td className="py-3 pl-4 pr-2 text-muted-foreground">{i + 1}</td>
                <td className="py-3 px-2 font-medium">{s.name}</td>
                <td className="py-3 px-2"><TeamBadge team={s.team} size="sm" /></td>
                <td className="text-center py-3 px-2 text-muted-foreground">{s.matches}</td>
                <td className="text-center py-3 pl-2 pr-4 font-display font-semibold text-primary">{s.goals}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
