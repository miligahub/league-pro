import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { MatchCard } from "@/components/league/MatchCard";
import { StandingsTable } from "@/components/league/StandingsTable";
import { ScorersList } from "@/components/league/ScorersList";
import { leagueBundleQuery, leagueScorersQuery } from "@/lib/league-data";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/liga/$slug/")({
  component: LeagueHome,
});

function LeagueHome() {
  const { slug } = Route.useParams();
  const { data, isLoading } = useQuery(leagueBundleQuery(slug));
  const scorersQ = useQuery(leagueScorersQuery(slug));

  const matches = data?.matches ?? [];
  const upcoming = matches.filter((m) => m.status === "scheduled").slice(0, 3);
  const recent = matches.filter((m) => m.status === "finished").slice(0, 4);

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-8">
        <section>
          <SectionTitle title="Próximos partidos" to={`/liga/${slug}/calendario`} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3 mt-4">
            {isLoading
              ? Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
              : upcoming.length
                ? upcoming.map((m) => <MatchCard key={m.id} match={m} slug={slug} />)
                : <EmptyMini text="No hay partidos programados." />}
          </div>
        </section>

        <section>
          <SectionTitle title="Últimos resultados" to={`/liga/${slug}/calendario`} />
          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            {isLoading
              ? Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
              : recent.length
                ? recent.map((m) => <MatchCard key={m.id} match={m} slug={slug} />)
                : <EmptyMini text="Aún no hay resultados." />}
          </div>
        </section>
      </div>

      <div className="space-y-8">
        <section>
          <SectionTitle title="Tabla general" to={`/liga/${slug}/tabla`} />
          <div className="mt-4">
            {isLoading ? <Skeleton className="h-72 rounded-xl" /> : <StandingsTable compact rows={data?.standings ?? []} zones={data?.tournament ? { playoffSlots: data.tournament.playoff_slots ?? 4, relegationSlots: data.tournament.relegation_slots ?? 0 } : undefined} />}
          </div>
        </section>

        <section>
          <SectionTitle title="Goleadores" to={`/liga/${slug}/goleadores`} />
          <div className="mt-4">
            {scorersQ.isLoading ? <Skeleton className="h-60 rounded-xl" /> : <ScorersList limit={5} scorers={scorersQ.data ?? []} />}
          </div>
        </section>
      </div>
    </div>
  );
}

function EmptyMini({ text }: { text: string }) {
  return (
    <div className="col-span-full rounded-xl border border-dashed border-border bg-card/50 px-4 py-6 text-center text-sm text-muted-foreground">
      {text}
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
