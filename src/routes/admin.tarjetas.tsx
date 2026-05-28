import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AdminTopbar } from "@/components/admin/AdminShell";
import { useAdminLeague } from "@/hooks/useAdminLeague";
import { supabase } from "@/integrations/supabase/client";
import {
  adminActiveTournamentKey,
  adminMatchesKey,
  adminPlayersKey,
  adminTeamsKey,
  getAdminActiveTournament,
  getAdminMatches,
  getAdminPlayers,
  getAdminTeams,
  type AdminMatch,
  type AdminPlayer,
  type AdminTeam,
} from "@/lib/api/admin-league";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/admin/tarjetas")({
  component: TarjetasPage,
});

type DiscEventType = "yellow_card" | "red_card" | "foul";

type DiscEvent = {
  id: string;
  match_id: string;
  player_id: string | null;
  team_id: string | null;
  type: DiscEventType;
  minute: number | null;
  description: string | null;
  notes: string | null;
  created_at: string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db: any = supabase;

const TYPE_LABEL: Record<DiscEventType, string> = {
  yellow_card: "Amarilla",
  red_card: "Roja",
  foul: "Falta",
};

const TYPE_BADGE: Record<DiscEventType, string> = {
  yellow_card: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  red_card: "bg-red-500/15 text-red-400 border-red-500/30",
  foul: "bg-orange-500/15 text-orange-400 border-orange-500/30",
};

async function getDisciplineEvents(matchIds: string[]): Promise<DiscEvent[]> {
  if (matchIds.length === 0) return [];
  const { data, error } = await db
    .from("match_events")
    .select("id, match_id, player_id, team_id, type, minute, description, notes, created_at")
    .in("match_id", matchIds)
    .in("type", ["yellow_card", "red_card", "foul"])
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

function TarjetasPage() {
  const { league, loading: leagueLoading } = useAdminLeague();
  const leagueId = league?.id;

  const tournamentQ = useQuery({
    queryKey: leagueId ? adminActiveTournamentKey(leagueId) : ["noop"],
    queryFn: () => getAdminActiveTournament(leagueId!),
    enabled: !!leagueId,
  });
  const tournamentId = tournamentQ.data?.id;

  const teamsQ = useQuery({
    queryKey: leagueId ? adminTeamsKey(leagueId) : ["noop"],
    queryFn: () => getAdminTeams(leagueId!),
    enabled: !!leagueId,
  });

  const playersQ = useQuery({
    queryKey: leagueId ? adminPlayersKey(leagueId) : ["noop"],
    queryFn: () => getAdminPlayers(leagueId!),
    enabled: !!leagueId,
  });

  const matchesQ = useQuery({
    queryKey: tournamentId ? adminMatchesKey(tournamentId) : ["noop"],
    queryFn: () => getAdminMatches(tournamentId!),
    enabled: !!tournamentId,
  });

  const matchIds = useMemo(
    () => (matchesQ.data ?? []).map((m) => m.id),
    [matchesQ.data],
  );

  const eventsQ = useQuery({
    queryKey: ["admin-discipline", tournamentId, matchIds.length],
    queryFn: () => getDisciplineEvents(matchIds),
    enabled: !!tournamentId && !matchesQ.isLoading,
  });

  const teamsById = useMemo(() => {
    const m = new Map<string, AdminTeam>();
    (teamsQ.data ?? []).forEach((t) => m.set(t.id, t));
    return m;
  }, [teamsQ.data]);

  const playersById = useMemo(() => {
    const m = new Map<string, AdminPlayer>();
    (playersQ.data ?? []).forEach((p) => m.set(p.id, p));
    return m;
  }, [playersQ.data]);

  const matchesById = useMemo(() => {
    const m = new Map<string, AdminMatch>();
    (matchesQ.data ?? []).forEach((mt) => m.set(mt.id, mt));
    return m;
  }, [matchesQ.data]);

  // Filtros
  const [fTeam, setFTeam] = useState<string>("all");
  const [fType, setFType] = useState<string>("all");
  const [fJornada, setFJornada] = useState<string>("all");
  const [fPlayer, setFPlayer] = useState<string>("all");

  const jornadas = useMemo(() => {
    const set = new Set<number>();
    (matchesQ.data ?? []).forEach((m) => {
      if (m.jornada != null) set.add(m.jornada);
    });
    return [...set].sort((a, b) => a - b);
  }, [matchesQ.data]);

  const events = eventsQ.data ?? [];

  const filtered = useMemo(() => {
    return events.filter((e) => {
      if (fType !== "all" && e.type !== fType) return false;
      if (fTeam !== "all" && e.team_id !== fTeam) return false;
      if (fPlayer !== "all" && e.player_id !== fPlayer) return false;
      if (fJornada !== "all") {
        const m = matchesById.get(e.match_id);
        if (!m || String(m.jornada ?? "") !== fJornada) return false;
      }
      return true;
    });
  }, [events, fType, fTeam, fPlayer, fJornada, matchesById]);

  // Totales
  const totals = useMemo(() => {
    const t = { yellow: 0, red: 0, foul: 0 };
    filtered.forEach((e) => {
      if (e.type === "yellow_card") t.yellow++;
      else if (e.type === "red_card") t.red++;
      else if (e.type === "foul") t.foul++;
    });
    return t;
  }, [filtered]);

  // Agrupación por jugador
  const byPlayer = useMemo(() => {
    const map = new Map<string, { player: AdminPlayer | null; team: AdminTeam | null; yellow: number; red: number; foul: number }>();
    filtered.forEach((e) => {
      const key = e.player_id ?? "—";
      const prev = map.get(key) ?? {
        player: e.player_id ? playersById.get(e.player_id) ?? null : null,
        team: e.team_id ? teamsById.get(e.team_id) ?? null : null,
        yellow: 0,
        red: 0,
        foul: 0,
      };
      if (e.type === "yellow_card") prev.yellow++;
      else if (e.type === "red_card") prev.red++;
      else prev.foul++;
      map.set(key, prev);
    });
    return [...map.entries()]
      .map(([id, v]) => ({ id, ...v, total: v.yellow + v.red + v.foul }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
  }, [filtered, playersById, teamsById]);

  // Agrupación por equipo
  const byTeam = useMemo(() => {
    const map = new Map<string, { team: AdminTeam | null; yellow: number; red: number; foul: number }>();
    filtered.forEach((e) => {
      const key = e.team_id ?? "—";
      const prev = map.get(key) ?? {
        team: e.team_id ? teamsById.get(e.team_id) ?? null : null,
        yellow: 0,
        red: 0,
        foul: 0,
      };
      if (e.type === "yellow_card") prev.yellow++;
      else if (e.type === "red_card") prev.red++;
      else prev.foul++;
      map.set(key, prev);
    });
    return [...map.entries()]
      .map(([id, v]) => ({ id, ...v, total: v.yellow + v.red + v.foul }))
      .sort((a, b) => b.total - a.total);
  }, [filtered, teamsById]);

  const isLoading =
    leagueLoading ||
    tournamentQ.isLoading ||
    teamsQ.isLoading ||
    playersQ.isLoading ||
    matchesQ.isLoading ||
    eventsQ.isLoading;

  const error =
    (tournamentQ.error as Error | null) ||
    (teamsQ.error as Error | null) ||
    (playersQ.error as Error | null) ||
    (matchesQ.error as Error | null) ||
    (eventsQ.error as Error | null);

  return (
    <>
      <AdminTopbar title="Revisión de tarjetas" />
      <main className="p-4 md:p-6 space-y-6">
        <div>
          <h2 className="font-display text-2xl font-semibold">Disciplina</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Amarillas, rojas y faltas registradas en los partidos de tu liga.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
            Error al cargar datos: {error.message}
          </div>
        )}

        {/* Totales */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard label="Amarillas" value={totals.yellow} color="text-yellow-400" />
          <StatCard label="Rojas" value={totals.red} color="text-red-400" />
          <StatCard label="Faltas" value={totals.foul} color="text-orange-400" />
          <StatCard label="Eventos totales" value={filtered.length} color="text-primary" />
        </div>

        {/* Filtros */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <FilterField label="Equipo">
              <Select value={fTeam} onValueChange={setFTeam}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {(teamsQ.data ?? []).map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FilterField>
            <FilterField label="Tipo">
              <Select value={fType} onValueChange={setFType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="yellow_card">Amarilla</SelectItem>
                  <SelectItem value="red_card">Roja</SelectItem>
                  <SelectItem value="foul">Falta</SelectItem>
                </SelectContent>
              </Select>
            </FilterField>
            <FilterField label="Jornada">
              <Select value={fJornada} onValueChange={setFJornada}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  {jornadas.map((j) => (
                    <SelectItem key={j} value={String(j)}>J{j}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FilterField>
            <FilterField label="Jugador">
              <Select value={fPlayer} onValueChange={setFPlayer}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {(playersQ.data ?? [])
                    .filter((p) => fTeam === "all" || p.team_id === fTeam)
                    .map((p) => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </FilterField>
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
            Cargando disciplina…
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
            No hay tarjetas o faltas registradas todavía.
          </div>
        ) : (
          <>
            <div className="grid lg:grid-cols-2 gap-6">
              <Section title="Top jugadores con más tarjetas">
                <div className="rounded-xl border border-border bg-card overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="text-xs uppercase tracking-wider text-muted-foreground bg-surface-elevated">
                      <tr>
                        <th className="text-left px-4 py-2">Jugador</th>
                        <th className="text-left px-4 py-2">Equipo</th>
                        <th className="text-center px-2 py-2">🟨</th>
                        <th className="text-center px-2 py-2">🟥</th>
                        <th className="text-center px-2 py-2">⚠️</th>
                        <th className="text-right px-4 py-2">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {byPlayer.map((r) => (
                        <tr key={r.id}>
                          <td className="px-4 py-2 font-medium">{r.player?.name ?? "—"}</td>
                          <td className="px-4 py-2 text-muted-foreground">{r.team?.name ?? "—"}</td>
                          <td className="px-2 py-2 text-center tabular">{r.yellow}</td>
                          <td className="px-2 py-2 text-center tabular">{r.red}</td>
                          <td className="px-2 py-2 text-center tabular">{r.foul}</td>
                          <td className="px-4 py-2 text-right font-display font-semibold tabular">{r.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Section>

              <Section title="Por equipo">
                <div className="rounded-xl border border-border bg-card overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="text-xs uppercase tracking-wider text-muted-foreground bg-surface-elevated">
                      <tr>
                        <th className="text-left px-4 py-2">Equipo</th>
                        <th className="text-center px-2 py-2">🟨</th>
                        <th className="text-center px-2 py-2">🟥</th>
                        <th className="text-center px-2 py-2">⚠️</th>
                        <th className="text-right px-4 py-2">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {byTeam.map((r) => (
                        <tr key={r.id}>
                          <td className="px-4 py-2 font-medium">{r.team?.name ?? "—"}</td>
                          <td className="px-2 py-2 text-center tabular">{r.yellow}</td>
                          <td className="px-2 py-2 text-center tabular">{r.red}</td>
                          <td className="px-2 py-2 text-center tabular">{r.foul}</td>
                          <td className="px-4 py-2 text-right font-display font-semibold tabular">{r.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Section>
            </div>

            <Section title={`Eventos (${filtered.length})`}>
              <div className="rounded-xl border border-border bg-card overflow-x-auto">
                <table className="w-full text-sm min-w-[800px]">
                  <thead className="text-xs uppercase tracking-wider text-muted-foreground bg-surface-elevated">
                    <tr>
                      <th className="text-left px-4 py-2">Jugador</th>
                      <th className="text-left px-4 py-2">Equipo</th>
                      <th className="text-left px-2 py-2">Tipo</th>
                      <th className="text-center px-2 py-2">Min</th>
                      <th className="text-left px-4 py-2">Partido</th>
                      <th className="text-center px-2 py-2">Jor.</th>
                      <th className="text-left px-4 py-2">Fecha</th>
                      <th className="text-left px-4 py-2">Notas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {filtered.map((e) => {
                      const match = matchesById.get(e.match_id);
                      const home = match?.home_team_id ? teamsById.get(match.home_team_id) : null;
                      const away = match?.away_team_id ? teamsById.get(match.away_team_id) : null;
                      const player = e.player_id ? playersById.get(e.player_id) : null;
                      const team = e.team_id ? teamsById.get(e.team_id) : null;
                      const note = e.description || e.notes || "";
                      const dateStr = match?.match_date
                        ? new Date(match.match_date).toLocaleDateString()
                        : new Date(e.created_at).toLocaleDateString();
                      return (
                        <tr key={e.id}>
                          <td className="px-4 py-2 font-medium">{player?.name ?? "—"}</td>
                          <td className="px-4 py-2 text-muted-foreground">{team?.name ?? "—"}</td>
                          <td className="px-2 py-2">
                            <span className={`inline-block px-2 py-0.5 rounded border text-[11px] ${TYPE_BADGE[e.type]}`}>
                              {TYPE_LABEL[e.type]}
                            </span>
                          </td>
                          <td className="px-2 py-2 text-center tabular">{e.minute ?? "—"}</td>
                          <td className="px-4 py-2 text-muted-foreground">
                            {home?.short_name ?? home?.name ?? "?"} vs {away?.short_name ?? away?.name ?? "?"}
                          </td>
                          <td className="px-2 py-2 text-center tabular">{match?.jornada ?? "—"}</td>
                          <td className="px-4 py-2 text-muted-foreground">{dateStr}</td>
                          <td className="px-4 py-2 text-muted-foreground max-w-[260px] truncate" title={note}>{note || "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Section>
          </>
        )}
      </main>
    </>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="text-xs text-muted-foreground uppercase tracking-wider">{label}</div>
      <div className={`mt-2 font-display text-3xl font-semibold tabular ${color}`}>{value}</div>
    </div>
  );
}

function FilterField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      {children}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="font-display font-semibold mb-3">{title}</h3>
      {children}
    </section>
  );
}
