import { computeStanding, type StandingRow } from "@/lib/mock-data";
import { TeamBadge } from "./TeamBadge";
import {
  DEFAULT_ZONE_CONFIG,
  getZoneForPosition,
  zoneClassName,
  type ZoneConfig,
} from "@/lib/standings-zones";

export function StandingsTable({
  compact = false,
  rows: rowsInput,
  zones = DEFAULT_ZONE_CONFIG,
}: {
  compact?: boolean;
  rows: StandingRow[];
  zones?: ZoneConfig;
}) {
  const rows = rowsInput.map(computeStanding).sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf);

  if (!rows.length) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-10 text-center text-sm text-muted-foreground">
        Aún no hay equipos registrados en este torneo.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <table className="w-full text-sm tabular">
        <thead>
          <tr className="text-muted-foreground border-b border-border bg-surface-elevated/50">
            <th className="text-left font-medium py-3 pl-4 pr-2 w-8">#</th>
            <th className="text-left font-medium py-3 px-2">Equipo</th>
            <th className="text-center font-medium py-3 px-2 w-10">PJ</th>
            {!compact && <>
              <th className="text-center font-medium py-3 px-2 w-10">G</th>
              <th className="text-center font-medium py-3 px-2 w-10">E</th>
              <th className="text-center font-medium py-3 px-2 w-10">P</th>
              <th className="text-center font-medium py-3 px-2 w-10">GF</th>
              <th className="text-center font-medium py-3 px-2 w-10">GC</th>
            </>}
            <th className="text-center font-medium py-3 px-2 w-10">DG</th>
            <th className="text-center font-medium py-3 pl-2 pr-4 w-12 text-primary">PTS</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const zone = zoneClassName(getZoneForPosition(i, rows.length, zones));
            return (
              <tr key={r.team.id} className="border-b border-border/60 last:border-0 hover:bg-surface-elevated/60 transition-colors">
                <td className="py-3 pl-4 pr-2">
                  <div className="flex items-center gap-2">
                    <span className={`h-4 w-0.5 rounded-full ${zone}`} />
                    <span className="text-muted-foreground">{i + 1}</span>
                  </div>
                </td>
                <td className="py-3 px-2"><TeamBadge team={r.team} size="sm" /></td>
                <td className="text-center py-3 px-2 text-muted-foreground">{r.pj}</td>
                {!compact && <>
                  <td className="text-center py-3 px-2">{r.g}</td>
                  <td className="text-center py-3 px-2">{r.e}</td>
                  <td className="text-center py-3 px-2">{r.p}</td>
                  <td className="text-center py-3 px-2 text-muted-foreground">{r.gf}</td>
                  <td className="text-center py-3 px-2 text-muted-foreground">{r.gc}</td>
                </>}
                <td className="text-center py-3 px-2">{r.dg > 0 ? `+${r.dg}` : r.dg}</td>
                <td className="text-center py-3 pl-2 pr-4 font-display font-semibold text-primary">{r.pts}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
