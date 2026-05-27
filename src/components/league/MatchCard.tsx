import { Link } from "@tanstack/react-router";
import type { Match } from "@/lib/mock-data";
import { TeamBadge } from "./TeamBadge";

function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" });
}
function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
}

export function MatchCard({ match, slug }: { match: Match; slug: string }) {
  const finished = match.status === "finished";
  return (
    <Link
      to="/liga/$slug/partido/$id"
      params={{ slug, id: match.id }}
      className="block rounded-xl border border-border bg-card hover:border-border-strong hover:bg-surface-elevated transition-all p-4"
    >
      <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
        <span>J{match.jornada} · {fmtDate(match.date)}</span>
        {match.status === "live" && (
          <span className="flex items-center gap-1.5 text-primary font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" /> EN VIVO
          </span>
        )}
        {match.status === "scheduled" && <span className="tabular">{fmtTime(match.date)}</span>}
        {finished && <span className="uppercase tracking-wide">Final</span>}
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <TeamBadge team={match.home} />
        <div className="font-display text-lg font-semibold tabular text-center min-w-[3rem]">
          {finished ? (
            <span>{match.homeScore} <span className="text-muted-foreground">-</span> {match.awayScore}</span>
          ) : (
            <span className="text-muted-foreground text-sm">vs</span>
          )}
        </div>
        <div className="justify-self-end"><TeamBadge team={match.away} /></div>
      </div>
    </Link>
  );
}
