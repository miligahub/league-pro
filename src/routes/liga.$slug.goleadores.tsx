import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { TeamBadge } from "@/components/league/TeamBadge";
import { leagueScorersQuery } from "@/lib/league-data";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/liga/$slug/goleadores")({
  component: Goleadores,
});

function Goleadores() {
  const { slug } = Route.useParams();
  const { data, isLoading } = useQuery(leagueScorersQuery(slug));
  const rows = [...(data ?? [])].sort((a, b) => b.goals - a.goals);

  return (
    <div>
      <h2 className="font-display text-2xl font-semibold mb-2">Goleadores</h2>
      <p className="text-sm text-muted-foreground mb-6">Tabla de máximos anotadores del torneo.</p>

      {isLoading ? (
        <Skeleton className="h-72 rounded-xl" />
      ) : !rows.length ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-12 text-center text-sm text-muted-foreground">
          Aún no hay goleadores registrados.
        </div>
      ) : (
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
      )}
    </div>
  );
}
