import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { StandingsTable } from "@/components/league/StandingsTable";
import { leagueBundleQuery } from "@/lib/league-data";
import { Skeleton } from "@/components/ui/skeleton";
import { buildLegend, DEFAULT_ZONE_CONFIG, type ZoneConfig } from "@/lib/standings-zones";

export const Route = createFileRoute("/liga/$slug/tabla")({
  component: Tabla,
});

function Tabla() {
  const { slug } = Route.useParams();
  const { data, isLoading } = useQuery(leagueBundleQuery(slug));

  const zones: ZoneConfig = data?.tournament
    ? {
        playoffSlots: data.tournament.playoff_slots ?? DEFAULT_ZONE_CONFIG.playoffSlots,
        relegationSlots: data.tournament.relegation_slots ?? DEFAULT_ZONE_CONFIG.relegationSlots,
      }
    : DEFAULT_ZONE_CONFIG;

  const rows = data?.standings ?? [];
  const legend = buildLegend(rows.length, zones);

  return (
    <div>
      <h2 className="font-display text-2xl font-semibold mb-2">Tabla general</h2>
      <p className="text-sm text-muted-foreground mb-6">Posiciones actualizadas tras cada jornada.</p>
      {isLoading ? <Skeleton className="h-96 rounded-xl" /> : <StandingsTable rows={rows} zones={zones} />}
      {legend.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
          {legend.map((item) => (
            <div key={item.kind} className="flex items-center gap-2">
              <span className={`h-3 w-0.5 rounded-full ${item.className}`} />
              {item.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
