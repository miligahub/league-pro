import { createFileRoute } from "@tanstack/react-router";
import { matches } from "@/lib/mock-data";
import { MatchCard } from "@/components/league/MatchCard";

export const Route = createFileRoute("/liga/$slug/calendario")({
  component: Calendario,
});

function Calendario() {
  const { slug } = Route.useParams();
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
