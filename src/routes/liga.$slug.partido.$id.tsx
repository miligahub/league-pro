import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { matches } from "@/lib/mock-data";
import { TeamBadge } from "@/components/league/TeamBadge";

export const Route = createFileRoute("/liga/$slug/partido/$id")({
  component: Partido,
});

function Partido() {
  const { slug, id } = Route.useParams();
  const m = matches.find((x) => x.id === id);
  if (!m) throw notFound();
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
        {finished ? (
          <div className="rounded-xl border border-border bg-card divide-y divide-border/60">
            <Event minute={12} team={m.home} player="Diego Ramírez" type="goal" />
            <Event minute={34} team={m.away} player="Luis Hernández" type="yellow_card" />
            <Event minute={58} team={m.home} player="Andrés Mora" type="goal" />
            <Event minute={72} team={m.away} player="Pedro Solís" type="goal" />
          </div>
        ) : (
          <EmptyState text="Los eventos aparecerán cuando inicie el partido." />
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
      <TeamBadge team={team} size="sm" showName={false} />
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
