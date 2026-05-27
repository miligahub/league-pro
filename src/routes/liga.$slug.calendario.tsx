import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { MatchCard } from "@/components/league/MatchCard";
import { leagueBundleQuery } from "@/lib/league-data";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/liga/$slug/calendario")({
  component: Calendario,
});

function Calendario() {
  const { slug } = Route.useParams();
  const { data, isLoading } = useQuery(leagueBundleQuery(slug));
  const matches = data?.matches ?? [];

  const byJornada = matches.reduce<Record<number, typeof matches>>((acc, m) => {
    (acc[m.jornada] ||= []).push(m);
    return acc;
  }, {});
  const jornadas = Object.keys(byJornada).map(Number).sort((a, b) => b - a);

  return (
    <div className="space-y-10">
      <div>
        <h2 className="font-display text-2xl font-semibold">Calendario</h2>
        <p className="text-sm text-muted-foreground mt-1">Partidos por jornada del torneo.</p>
      </div>

      {isLoading && (
        <div className="grid sm:grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      )}

      {!isLoading && !jornadas.length && (
        <div className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-12 text-center text-sm text-muted-foreground">
          No hay partidos programados todavía.
        </div>
      )}

      {jornadas.map((j) => (
        <section key={j}>
          <div className="flex items-center gap-3 mb-4">
            <div className="font-display font-semibold text-primary">Jornada {j}</div>
            <div className="flex-1 h-px bg-border" />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {byJornada[j].map((m) => <MatchCard key={m.id} match={m} slug={slug} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
