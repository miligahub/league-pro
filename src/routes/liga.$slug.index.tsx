import { createFileRoute, Link } from "@tanstack/react-router";
import { matches } from "@/lib/mock-data";
import { MatchCard } from "@/components/league/MatchCard";
import { StandingsTable } from "@/components/league/StandingsTable";
import { ScorersList } from "@/components/league/ScorersList";

export const Route = createFileRoute("/liga/$slug/")({
  component: LeagueHome,
});

function LeagueHome() {
  const { slug } = Route.useParams();
  const upcoming = matches.filter((m) => m.status === "scheduled").slice(0, 3);
  const recent = matches.filter((m) => m.status === "finished").slice(0, 4);

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-8">
        <section>
          <SectionTitle title="Próximos partidos" to={`/liga/${slug}/calendario`} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3 mt-4">
            {upcoming.map((m) => <MatchCard key={m.id} match={m} slug={slug} />)}
          </div>
        </section>

        <section>
          <SectionTitle title="Últimos resultados" to={`/liga/${slug}/calendario`} />
          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            {recent.map((m) => <MatchCard key={m.id} match={m} slug={slug} />)}
          </div>
        </section>
      </div>

      <div className="space-y-8">
        <section>
          <SectionTitle title="Tabla general" to={`/liga/${slug}/tabla`} />
          <div className="mt-4"><StandingsTable compact /></div>
        </section>

        <section>
          <SectionTitle title="Goleadores" to={`/liga/${slug}/goleadores`} />
          <div className="mt-4"><ScorersList limit={5} /></div>
        </section>
      </div>
    </div>
  );
}

function SectionTitle({ title, to }: { title: string; to: string }) {
  return (
    <div className="flex items-end justify-between">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      <Link to={to} className="text-xs text-muted-foreground hover:text-primary">Ver todo →</Link>
    </div>
  );
}
