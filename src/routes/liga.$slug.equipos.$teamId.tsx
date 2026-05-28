import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { teamDetailQuery } from "@/lib/api/public-league";
import { Skeleton } from "@/components/ui/skeleton";
import { TeamBadge } from "@/components/league/TeamBadge";

export const Route = createFileRoute("/liga/$slug/equipos/$teamId")({
  component: TeamDetail,
});

function TeamDetail() {
  const { slug, teamId } = Route.useParams();
  const { data, isLoading, error } = useQuery(teamDetailQuery(slug, teamId));

  const top = useMemo(() => {
    if (!data) return null;
    let scorer: { name: string; value: number } | null = null;
    let cards: { name: string; value: number } | null = null;
    let fouls: { name: string; value: number } | null = null;
    for (const p of data.players) {
      const s = data.playerStats.get(p.id);
      if (!s) continue;
      const cardsTotal = s.yellow + s.red;
      if (s.goals > 0 && (!scorer || s.goals > scorer.value)) scorer = { name: p.name, value: s.goals };
      if (cardsTotal > 0 && (!cards || cardsTotal > cards.value)) cards = { name: p.name, value: cardsTotal };
      if (s.fouls > 0 && (!fouls || s.fouls > fouls.value)) fouls = { name: p.name, value: s.fouls };
    }
    return { scorer, cards, fouls };
  }, [data]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (error || !data) {
    return <EmptyState text="No se pudo cargar el equipo." backSlug={slug} />;
  }
  if (data.notFound) {
    return <EmptyState text="Equipo no encontrado." backSlug={slug} />;
  }
  if (!data.belongsToLeague) {
    return <EmptyState text="Este equipo no pertenece a esta liga." backSlug={slug} />;
  }

  const team = data.teamModel!;
  const now = Date.now();
  const past = data.teamMatches.filter((m) => m.status === "finished" || new Date(m.date).getTime() < now)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  const upcoming = data.teamMatches.filter((m) => m.status !== "finished" && new Date(m.date).getTime() >= now)
    .sort((a, b) => +new Date(a.date) - +new Date(b.date));

  const s = data.standing;

  return (
    <div className="space-y-8">
      <Link
        to="/liga/$slug/equipos"
        params={{ slug }}
        className="text-xs text-muted-foreground hover:text-foreground"
      >
        ← Volver a equipos
      </Link>

      {/* Header */}
      <div className="rounded-2xl border border-border-strong bg-surface p-6 flex items-center gap-5">
        <div
          className="h-20 w-20 rounded-xl ring-1 ring-border flex items-center justify-center font-display font-bold text-2xl shrink-0"
          style={{ background: `color-mix(in oklab, ${team.color} 18%, var(--surface))`, color: team.color }}
        >
          {team.short}
        </div>
        <div className="min-w-0">
          <div className="text-xs text-muted-foreground uppercase tracking-wider">
            {data.league.name}{data.tournament ? ` · ${data.tournament.name}` : ""}
          </div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold mt-0.5 truncate">{team.name}</h1>
          <div className="text-sm text-muted-foreground">{team.short}</div>
        </div>
      </div>

      {/* Stats */}
      <section>
        <h2 className="font-display text-lg font-semibold mb-3">Estadísticas</h2>
        {s ? (
          <div className="grid grid-cols-3 md:grid-cols-7 gap-2">
            <Stat label="Pos." value={data.standingPosition ?? "—"} accent />
            <Stat label="PTS" value={s.g * 3 + s.e} accent />
            <Stat label="PJ" value={s.pj} />
            <Stat label="G" value={s.g} />
            <Stat label="E" value={s.e} />
            <Stat label="P" value={s.p} />
            <Stat label="DG" value={s.gf - s.gc} />
          </div>
        ) : (
          <EmptyInline text="Sin datos en la tabla todavía." />
        )}
        {s && (
          <div className="mt-2 text-xs text-muted-foreground">
            Goles a favor: <span className="text-foreground font-medium">{s.gf}</span> · Goles en contra:{" "}
            <span className="text-foreground font-medium">{s.gc}</span>
          </div>
        )}
      </section>

      {/* Destacados */}
      {top && (top.scorer || top.cards || top.fouls) && (
        <section>
          <h2 className="font-display text-lg font-semibold mb-3">Destacados del equipo</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {top.scorer && <Highlight title="Máximo goleador" name={top.scorer.name} value={`${top.scorer.value} ⚽`} />}
            {top.cards && <Highlight title="Más tarjetas" name={top.cards.name} value={`${top.cards.value} 🟨🟥`} />}
            {top.fouls && <Highlight title="Más faltas" name={top.fouls.name} value={`${top.fouls.value} ⚠️`} />}
          </div>
        </section>
      )}

      {/* Próximos */}
      <section>
        <h2 className="font-display text-lg font-semibold mb-3">Próximos partidos</h2>
        {upcoming.length ? (
          <div className="rounded-xl border border-border bg-card divide-y divide-border/60">
            {upcoming.slice(0, 5).map((m) => <MatchRow key={m.id} m={m} slug={slug} teamId={teamId} />)}
          </div>
        ) : (
          <EmptyInline text="No hay próximos partidos." />
        )}
      </section>

      {/* Últimos */}
      <section>
        <h2 className="font-display text-lg font-semibold mb-3">Últimos partidos</h2>
        {past.length ? (
          <div className="rounded-xl border border-border bg-card divide-y divide-border/60">
            {past.slice(0, 8).map((m) => <MatchRow key={m.id} m={m} slug={slug} teamId={teamId} />)}
          </div>
        ) : (
          <EmptyInline text="Este equipo todavía no tiene partidos registrados." />
        )}
      </section>

      {/* Jugadores */}
      <section>
        <h2 className="font-display text-lg font-semibold mb-3">Jugadores</h2>
        {!data.players.length ? (
          <EmptyInline text="Este equipo todavía no tiene jugadores registrados." />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead className="text-xs uppercase tracking-wider text-muted-foreground">
                <tr className="border-b border-border">
                  <th className="text-left px-3 py-2 w-12">#</th>
                  <th className="text-left px-3 py-2">Jugador</th>
                  <th className="text-left px-3 py-2 hidden sm:table-cell">Pos.</th>
                  <th className="text-right px-3 py-2">⚽</th>
                  <th className="text-right px-3 py-2">🟨</th>
                  <th className="text-right px-3 py-2">🟥</th>
                  <th className="text-right px-3 py-2">⚠️</th>
                </tr>
              </thead>
              <tbody>
                {data.players.map((p) => {
                  const st = data.playerStats.get(p.id);
                  return (
                    <tr key={p.id} className="border-b border-border/60 last:border-0 hover:bg-surface-elevated/40">
                      <td className="px-3 py-2 tabular text-muted-foreground">{p.number ?? "—"}</td>
                      <td className="px-3 py-2 font-medium">{p.name}</td>
                      <td className="px-3 py-2 text-muted-foreground hidden sm:table-cell">{p.position ?? "—"}</td>
                      <td className="px-3 py-2 text-right tabular">{st?.goals ?? 0}</td>
                      <td className="px-3 py-2 text-right tabular">{st?.yellow ?? 0}</td>
                      <td className="px-3 py-2 text-right tabular">{st?.red ?? 0}</td>
                      <td className="px-3 py-2 text-right tabular">{st?.fouls ?? 0}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number | string; accent?: boolean }) {
  return (
    <div className={`rounded-lg border bg-card px-3 py-2.5 text-center ${accent ? "border-primary/40" : "border-border"}`}>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`font-display text-xl font-semibold mt-0.5 tabular ${accent ? "text-primary" : ""}`}>{value}</div>
    </div>
  );
}

function Highlight({ title, name, value }: { title: string; name: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{title}</div>
      <div className="mt-1 font-medium truncate">{name}</div>
      <div className="text-sm text-primary tabular">{value}</div>
    </div>
  );
}

function MatchRow({ m, slug, teamId }: { m: any; slug: string; teamId: string }) {
  const isHome = m.home.id === teamId;
  const rival = isHome ? m.away : m.home;
  const finished = m.status === "finished";
  const myScore = isHome ? m.homeScore : m.awayScore;
  const rivalScore = isHome ? m.awayScore : m.homeScore;
  return (
    <Link
      to="/liga/$slug/partido/$id"
      params={{ slug, id: m.id }}
      className="flex items-center gap-3 px-4 py-3 hover:bg-surface-elevated/40 transition"
    >
      <div className="text-xs text-muted-foreground w-16 shrink-0">J{m.jornada}</div>
      <div className="text-xs text-muted-foreground w-14 shrink-0">{isHome ? "Local" : "Visit."}</div>
      <div className="flex-1 min-w-0">
        <TeamBadge team={rival} size="sm" />
      </div>
      <div className="text-sm tabular shrink-0 w-20 text-right">
        {finished ? (
          <span className={myScore > rivalScore ? "text-primary font-semibold" : myScore < rivalScore ? "text-destructive" : ""}>
            {myScore} - {rivalScore}
          </span>
        ) : (
          <span className="text-muted-foreground">
            {new Date(m.date).toLocaleDateString("es-MX", { day: "2-digit", month: "short" })}
          </span>
        )}
      </div>
    </Link>
  );
}

function EmptyInline({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card/50 px-4 py-6 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}

function EmptyState({ text, backSlug }: { text: string; backSlug: string }) {
  return (
    <div className="max-w-md mx-auto text-center py-16">
      <h2 className="font-display text-xl font-semibold">{text}</h2>
      <Link to="/liga/$slug/equipos" params={{ slug: backSlug }} className="mt-4 inline-block text-sm text-primary hover:underline">
        ← Volver a equipos
      </Link>
    </div>
  );
}
