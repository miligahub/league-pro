import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { AdminTopbar } from "@/components/admin/AdminShell";
import { useAdminLeague } from "@/hooks/useAdminLeague";
import {
  adminActiveTournamentKey,
  adminMatchesKey,
  adminTeamsKey,
  getAdminActiveTournament,
  getAdminMatches,
  getAdminTeams,
  type AdminMatch,
  type AdminTeam,
} from "@/lib/api/admin-league";

export const Route = createFileRoute("/admin/jornadas")({
  component: Jornadas,
});

const STATUS_LABEL: Record<string, string> = {
  scheduled: "Programado",
  live: "En vivo",
  finished: "Final",
  postponed: "Pospuesto",
};

function Jornadas() {
  const { league, loading: leagueLoading } = useAdminLeague();

  const tournamentQuery = useQuery({
    queryKey: adminActiveTournamentKey(league?.id ?? "none"),
    queryFn: () => getAdminActiveTournament(league!.id),
    enabled: !!league,
  });
  const tournament = tournamentQuery.data ?? null;

  const teamsQuery = useQuery({
    queryKey: adminTeamsKey(league?.id ?? "none"),
    queryFn: () => getAdminTeams(league!.id),
    enabled: !!league,
  });
  const teamById = useMemo(() => {
    const m = new Map<string, AdminTeam>();
    (teamsQuery.data ?? []).forEach((t) => m.set(t.id, t));
    return m;
  }, [teamsQuery.data]);

  const matchesQuery = useQuery({
    queryKey: adminMatchesKey(tournament?.id ?? "none"),
    queryFn: () => getAdminMatches(tournament!.id),
    enabled: !!tournament,
  });

  const grouped = useMemo(() => {
    const groups = new Map<string, AdminMatch[]>();
    (matchesQuery.data ?? []).forEach((m) => {
      const key = m.jornada != null ? String(m.jornada) : "sin";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(m);
    });
    return [...groups.entries()].sort(([a], [b]) => {
      if (a === "sin") return 1;
      if (b === "sin") return -1;
      return Number(a) - Number(b);
    });
  }, [matchesQuery.data]);

  const loading =
    leagueLoading || tournamentQuery.isLoading || matchesQuery.isLoading || teamsQuery.isLoading;

  return (
    <>
      <AdminTopbar title="Jornadas" />
      <main className="p-4 md:p-6">
        <div className="mb-6">
          <h2 className="font-display text-2xl font-semibold">Jornadas</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {tournament
              ? `${tournament.name}${tournament.season ? ` · ${tournament.season}` : ""}`
              : "Programa los partidos por fecha de juego."}
          </p>
        </div>

        {loading ? (
          <div className="rounded-xl border border-border bg-card p-8 text-sm text-muted-foreground text-center">
            Cargando…
          </div>
        ) : !tournament ? (
          <div className="rounded-xl border border-border bg-card p-8 text-sm text-muted-foreground text-center">
            No hay torneo activo para esta liga.
          </div>
        ) : grouped.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-8 text-sm text-muted-foreground text-center">
            Aún no hay partidos programados.
          </div>
        ) : (
          <div className="space-y-6">
            {grouped.map(([key, ms]) => (
              <section key={key} className="rounded-xl border border-border bg-card overflow-hidden">
                <header className="px-4 py-3 border-b border-border bg-surface-elevated/40 flex items-center justify-between">
                  <h3 className="font-display font-semibold">
                    {key === "sin" ? "Sin jornada" : `Jornada ${key}`}
                  </h3>
                  <span className="text-xs text-muted-foreground">
                    {ms.length} partido{ms.length === 1 ? "" : "s"}
                  </span>
                </header>
                <ul className="divide-y divide-border/60">
                  {ms.map((m) => {
                    const home = m.home_team_id ? teamById.get(m.home_team_id) : null;
                    const away = m.away_team_id ? teamById.get(m.away_team_id) : null;
                    const finished = m.status === "finished";
                    const live = m.status === "live";
                    const showScore = finished || live;
                    const date = m.match_date ? new Date(m.match_date) : null;
                    return (
                      <li
                        key={m.id}
                        className="grid grid-cols-[1fr_auto_1fr_auto] items-center gap-4 px-4 py-3"
                      >
                        <div className="text-sm font-medium text-right truncate">
                          {home?.name ?? "—"}
                        </div>
                        <div className="font-display font-semibold tabular min-w-[4rem] text-center">
                          {showScore ? (
                            `${m.home_score} - ${m.away_score}`
                          ) : (
                            <span className="text-xs text-muted-foreground">vs</span>
                          )}
                        </div>
                        <div className="text-sm font-medium truncate">{away?.name ?? "—"}</div>
                        <div className="text-xs text-muted-foreground text-right space-y-0.5">
                          <div>
                            {date
                              ? date.toLocaleString("es-MX", {
                                  weekday: "short",
                                  day: "2-digit",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : "Sin fecha"}
                          </div>
                          <div>
                            {m.venue ? `${m.venue} · ` : ""}
                            <span
                              className={
                                finished
                                  ? "text-muted-foreground"
                                  : live
                                    ? "text-primary"
                                    : m.status === "postponed"
                                      ? "text-destructive"
                                      : "text-muted-foreground"
                              }
                            >
                              {STATUS_LABEL[m.status] ?? m.status}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
