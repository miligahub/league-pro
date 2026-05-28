import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { TeamBadge } from "@/components/league/TeamBadge";
import { matchDetailQuery } from "@/lib/league-data";
import { Skeleton } from "@/components/ui/skeleton";
import type { EventRow } from "@/lib/api/public-league";

export const Route = createFileRoute("/liga/$slug/partido/$id")({
  component: Partido,
});

const TYPE_META: Record<
  EventRow["type"],
  { icon: string; label: string; tone: string }
> = {
  goal: { icon: "⚽", label: "Gol", tone: "text-primary" },
  yellow_card: { icon: "🟨", label: "Amarilla", tone: "text-warning" },
  red_card: { icon: "🟥", label: "Roja", tone: "text-destructive" },
  foul: { icon: "⚠️", label: "Falta", tone: "text-muted-foreground" },
};

function Partido() {
  const { slug, id } = Route.useParams();
  const { data, isLoading } = useQuery(matchDetailQuery(id));

  const discipline = useMemo(() => {
    const map = new Map<string, { yellow: number; red: number }>();
    if (!data) return map;
    for (const ev of data.events) {
      if (!ev.team_id) continue;
      if (ev.type !== "yellow_card" && ev.type !== "red_card") continue;
      const entry = map.get(ev.team_id) ?? { yellow: 0, red: 0 };
      if (ev.type === "yellow_card") entry.yellow++;
      else entry.red++;
      map.set(ev.team_id, entry);
    }
    return map;
  }, [data]);

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
    );
  }

  if (!data || !data.match) {
    return (
      <div className="max-w-3xl mx-auto text-center py-16">
        <h2 className="font-display text-2xl font-semibold">Partido no encontrado</h2>
        <Link
          to="/liga/$slug/calendario"
          params={{ slug }}
          className="mt-4 inline-block text-sm text-primary hover:underline"
        >
          ← Volver al calendario
        </Link>
      </div>
    );
  }

  const m = data.match;
  const finished = m.status === "finished";
  const sortedEvents = [...data.events].sort(
    (a, b) => (a.minute ?? 0) - (b.minute ?? 0),
  );

  return (
    <div className="max-w-3xl mx-auto">
      <Link
        to="/liga/$slug/calendario"
        params={{ slug }}
        className="text-xs text-muted-foreground hover:text-foreground"
      >
        ← Volver al calendario
      </Link>

      <div className="mt-4 rounded-2xl border border-border-strong bg-surface overflow-hidden">
        <div className="px-6 py-3 text-center text-xs text-muted-foreground border-b border-border bg-surface-elevated">
          Jornada {m.jornada} ·{" "}
          {new Date(m.date).toLocaleString("es-MX", {
            weekday: "long",
            day: "numeric",
            month: "long",
            hour: "2-digit",
            minute: "2-digit",
          })}
          {m.venue && <span> · {m.venue}</span>}
        </div>
        <div className="p-8 grid grid-cols-[1fr_auto_1fr] items-center gap-6">
          <TeamSide team={m.home} role="Local" discipline={discipline.get(m.home.id)} />
          <div className="text-center">
            {finished ? (
              <div className="font-display font-semibold text-5xl tabular">
                {m.homeScore} <span className="text-muted-foreground">-</span> {m.awayScore}
              </div>
            ) : (
              <div className="font-display text-2xl text-muted-foreground">VS</div>
            )}
            <div className="mt-2 text-xs uppercase tracking-wider text-muted-foreground">
              {finished ? "Final" : "Por jugarse"}
            </div>
          </div>
          <TeamSide team={m.away} role="Visitante" discipline={discipline.get(m.away.id)} />
        </div>
      </div>

      <div className="mt-8">
        <h3 className="font-display font-semibold mb-3">Eventos del partido</h3>
        {sortedEvents.length ? (
          <div className="rounded-xl border border-border bg-card divide-y divide-border/60">
            {sortedEvents.map((ev) => {
              const team = ev.team_id ? data.teamMap.get(ev.team_id) : undefined;
              const player = ev.player_id ? data.playerMap.get(ev.player_id) : undefined;
              const meta = TYPE_META[ev.type];
              return (
                <div
                  key={ev.id}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  <div className="w-10 text-right tabular text-sm text-muted-foreground">
                    {ev.minute ?? 0}'
                  </div>
                  <div className="w-6 text-center text-base" aria-hidden>
                    {meta.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">
                      <span className={meta.tone}>{meta.label}</span>
                      {player ? ` — ${player.name}` : ""}
                    </div>
                    {ev.description ? (
                      <div className="text-xs text-muted-foreground truncate">
                        {ev.description}
                      </div>
                    ) : null}
                  </div>
                  {team && (
                    <div className="shrink-0">
                      <TeamBadge team={team} size="sm" showName={false} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            text={
              finished
                ? "No se registraron eventos en este partido."
                : "Los eventos aparecerán cuando inicie el partido."
            }
          />
        )}
      </div>
    </div>
  );
}

function TeamSide({
  team,
  role,
  discipline,
}: {
  team: { id: string; name: string; short: string; color: string };
  role: string;
  discipline?: { yellow: number; red: number };
}) {
  return (
    <div className="text-center">
      <div
        className="h-20 w-20 mx-auto rounded-xl ring-1 ring-border flex items-center justify-center font-display font-bold text-2xl"
        style={{
          background: `color-mix(in oklab, ${team.color} 18%, var(--surface))`,
          color: team.color,
        }}
      >
        {team.short}
      </div>
      <div className="mt-3 font-medium">{team.name}</div>
      <div className="text-xs text-muted-foreground">{role}</div>
      {discipline && (discipline.yellow > 0 || discipline.red > 0) && (
        <div className="mt-2 flex items-center justify-center gap-2 text-xs">
          {discipline.yellow > 0 && (
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-3 w-2.5 bg-warning rounded-sm" />
              {discipline.yellow}
            </span>
          )}
          {discipline.red > 0 && (
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-3 w-2.5 bg-destructive rounded-sm" />
              {discipline.red}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-10 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}
