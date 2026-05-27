import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { TeamBadge } from "@/components/league/TeamBadge";
import { matchDetailQuery } from "@/lib/league-data";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/liga/$slug/partido/$id")({
  component: Partido,
});

function Partido() {
  const { slug, id } = Route.useParams();
  const { data, isLoading } = useQuery(matchDetailQuery(id));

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
        <Link to="/liga/$slug/calendario" params={{ slug }} className="mt-4 inline-block text-sm text-primary hover:underline">
          ← Volver al calendario
        </Link>
      </div>
    );
  }

  const m = data.match;
  const finished = m.status === "finished";

  return (
    <div className="max-w-3xl mx-auto">
      <Link to="/liga/$slug/calendario" params={{ slug }} className="text-xs text-muted-foreground hover:text-foreground">
        ← Volver al calendario
      </Link>

      <div className="mt-4 rounded-2xl border border-border-strong bg-surface overflow-hidden">
        <div className="px-6 py-3 text-center text-xs text-muted-foreground border-b border-border bg-surface-elevated">
          Jornada {m.jornada} · {new Date(m.date).toLocaleString("es-MX", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
          {m.venue && <span> · {m.venue}</span>}
        </div>
        <div className="p-8 grid grid-cols-[1fr_auto_1fr] items-center gap-6">
          <div className="text-center">
            <div className="h-20 w-20 mx-auto rounded-xl ring-1 ring-border flex items-center justify-center font-display font-bold text-2xl"
              style={{ background: `color-mix(in oklab, ${m.home.color} 18%, var(--surface))`, color: m.home.color }}>
              {m.home.short}
            </div>
            <div className="mt-3 font-medium">{m.home.name}</div>
            <div className="text-xs text-muted-foreground">Local</div>
          </div>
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
          <div className="text-center">
            <div className="h-20 w-20 mx-auto rounded-xl ring-1 ring-border flex items-center justify-center font-display font-bold text-2xl"
              style={{ background: `color-mix(in oklab, ${m.away.color} 18%, var(--surface))`, color: m.away.color }}>
              {m.away.short}
            </div>
            <div className="mt-3 font-medium">{m.away.name}</div>
            <div className="text-xs text-muted-foreground">Visitante</div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="font-display font-semibold mb-3">Eventos del partido</h3>
        {data.events.length ? (
          <div className="rounded-xl border border-border bg-card divide-y divide-border/60">
            {data.events.map((ev) => {
              const team = ev.team_id ? data.teamMap.get(ev.team_id) : undefined;
              const player = ev.player_id ? data.playerMap.get(ev.player_id) : undefined;
              return (
                <Event
                  key={ev.id}
                  minute={ev.minute ?? 0}
                  team={team}
                  player={player?.name ?? "—"}
                  type={ev.type}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState text={finished ? "No se registraron eventos en este partido." : "Los eventos aparecerán cuando inicie el partido."} />
        )}
      </div>
    </div>
  );
}

function Event({ minute, team, player, type }: { minute: number; team: any; player: string; type: "goal" | "yellow_card" | "red_card" }) {
  const icons = {
    goal: <span className="text-primary">⚽</span>,
    yellow_card: <span className="inline-block h-4 w-3 bg-warning rounded-sm" />,
    red_card: <span className="inline-block h-4 w-3 bg-destructive rounded-sm" />,
  };
  return (
    <div className="flex items-center gap-4 px-4 py-3">
      <div className="w-10 text-right tabular text-sm text-muted-foreground">{minute}'</div>
      <div className="w-6 flex justify-center">{icons[type]}</div>
      <div className="flex-1 text-sm font-medium">{player}</div>
      {team && <TeamBadge team={team} size="sm" showName={false} />}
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
