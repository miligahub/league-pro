import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { StandingsTable } from "@/components/league/StandingsTable";
import { leagueBundleQuery } from "@/lib/league-data";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/liga/$slug/tabla")({
  component: Tabla,
});

function Tabla() {
  const { slug } = Route.useParams();
  const { data, isLoading } = useQuery(leagueBundleQuery(slug));

  return (
    <div>
      <h2 className="font-display text-2xl font-semibold mb-2">Tabla general</h2>
      <p className="text-sm text-muted-foreground mb-6">Posiciones actualizadas tras cada jornada.</p>
      {isLoading ? <Skeleton className="h-96 rounded-xl" /> : <StandingsTable rows={data?.standings ?? []} />}
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-2"><span className="h-3 w-0.5 rounded-full bg-primary" /> Liguilla</div>
        <div className="flex items-center gap-2"><span className="h-3 w-0.5 rounded-full bg-destructive/70" /> Descenso</div>
      </div>
    </div>
  );
}
