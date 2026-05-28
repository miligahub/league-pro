// Capa centralizada de acceso a datos públicos de la liga.
// Toda query a Supabase para rutas públicas vive aquí.
// Los componentes solo consumen estos helpers vía TanStack Query.

import { supabase } from "@/integrations/supabase/client";
import type { Team, Match, StandingRow, Scorer } from "@/lib/mock-data";

// Supabase types están vacíos hasta regenerar. Usamos accessor sin tipar
// y normalizamos a tipos fuertes en este módulo.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db: any = supabase;

const DEFAULT_COLOR = "oklch(0.7 0.18 145)";

// ---------- Tipos crudos ----------

export type LeagueRow = {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  primary_color: string | null;
};

export type TournamentRow = {
  id: string;
  league_id: string;
  name: string;
  season: string | null;
  active: boolean;
  playoff_slots: number;
  relegation_slots: number;
};

export type RawMatch = {
  id: string;
  tournament_id: string;
  home_team_id: string | null;
  away_team_id: string | null;
  match_date: string | null;
  status: "scheduled" | "live" | "finished" | "postponed";
  home_score: number;
  away_score: number;
  jornada: number | null;
  venue: string | null;
};

export type EventRow = {
  id: string;
  match_id: string;
  player_id: string | null;
  team_id: string | null;
  type: "goal" | "yellow_card" | "red_card" | "foul";
  minute: number | null;
  description?: string | null;
};

export type PlayerRow = {
  id: string;
  team_id: string;
  name: string;
  number: number | null;
  position: string | null;
};

// ---------- Helpers ----------

function shortFromName(name: string, fallback?: string | null) {
  if (fallback && fallback.trim()) return fallback.trim().slice(0, 3).toUpperCase();
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0] + (parts[1][1] ?? "")).toUpperCase();
  return name.slice(0, 3).toUpperCase();
}

function mapTeam(row: any): Team {
  return {
    id: row.id,
    name: row.name,
    short: shortFromName(row.name, row.short_name),
    color: row.color || DEFAULT_COLOR,
  };
}

function toMatch(raw: RawMatch, teamMap: Map<string, Team>): Match | null {
  const home = raw.home_team_id ? teamMap.get(raw.home_team_id) : undefined;
  const away = raw.away_team_id ? teamMap.get(raw.away_team_id) : undefined;
  if (!home || !away) return null;
  const status: Match["status"] = raw.status === "postponed" ? "scheduled" : raw.status;
  return {
    id: raw.id,
    date: raw.match_date ?? new Date().toISOString(),
    home,
    away,
    homeScore: status === "finished" ? raw.home_score : null,
    awayScore: status === "finished" ? raw.away_score : null,
    status,
    jornada: raw.jornada ?? 1,
    venue: raw.venue ?? undefined,
  };
}

// ---------- Queries primitivas ----------

export async function getLeagueBySlug(slug: string): Promise<LeagueRow | null> {
  const { data, error } = await db
    .from("leagues")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

export async function getActiveTournament(leagueId: string): Promise<TournamentRow | null> {
  const { data, error } = await db
    .from("tournaments")
    .select("*")
    .eq("league_id", leagueId)
    .eq("active", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

export async function getLeagueTeams(leagueId: string): Promise<Team[]> {
  const { data, error } = await db
    .from("teams")
    .select("*")
    .eq("league_id", leagueId)
    .order("name");
  if (error) throw error;
  return (data ?? []).map(mapTeam);
}

export async function getTournamentMatches(tournamentId: string): Promise<RawMatch[]> {
  const { data, error } = await db
    .from("matches")
    .select("*")
    .eq("tournament_id", tournamentId)
    .order("match_date", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getMatchById(matchId: string): Promise<RawMatch | null> {
  const { data, error } = await db
    .from("matches")
    .select("*")
    .eq("id", matchId)
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

export async function getMatchEvents(matchId: string): Promise<EventRow[]> {
  const { data, error } = await db
    .from("match_events")
    .select("id, match_id, player_id, team_id, type, minute, description")
    .eq("match_id", matchId)
    .order("minute", { ascending: true, nullsFirst: false });
  if (error) throw error;
  return data ?? [];
}

async function getEventsForTournament(tournamentId: string): Promise<EventRow[]> {
  // Filtro por torneo vía join inner (sin FK declarada PostgREST aún resuelve
  // por nombre de tabla si la relación está implícita por columna; si llegara
  // a fallar caemos a un fetch en dos pasos).
  const { data, error } = await db
    .from("match_events")
    .select("id, match_id, player_id, team_id, type, minute, matches!inner(tournament_id)")
    .eq("matches.tournament_id", tournamentId);
  if (error) {
    // Fallback: leer matches del torneo y filtrar eventos por match_id.
    const matches = await getTournamentMatches(tournamentId);
    const ids = matches.map((m) => m.id);
    if (!ids.length) return [];
    const r = await db.from("match_events").select("*").in("match_id", ids);
    if (r.error) throw r.error;
    return r.data ?? [];
  }
  return (data ?? []) as EventRow[];
}

async function getPlayersForLeague(leagueId: string): Promise<PlayerRow[]> {
  const { data, error } = await db
    .from("players")
    .select("id, team_id, name, number, position, teams!inner(league_id)")
    .eq("teams.league_id", leagueId);
  if (error) {
    const teams = await getLeagueTeams(leagueId);
    const ids = teams.map((t) => t.id);
    if (!ids.length) return [];
    const r = await db.from("players").select("*").in("team_id", ids);
    if (r.error) throw r.error;
    return r.data ?? [];
  }
  return (data ?? []) as PlayerRow[];
}

async function getPlayersByIds(ids: string[]): Promise<PlayerRow[]> {
  if (!ids.length) return [];
  const { data, error } = await db.from("players").select("*").in("id", ids);
  if (error) throw error;
  return data ?? [];
}

// ---------- Cálculos derivados ----------

export function getStandings(teams: Team[], rawMatches: RawMatch[]): StandingRow[] {
  const init = new Map<string, StandingRow>();
  for (const t of teams) init.set(t.id, { team: t, pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0 });

  for (const m of rawMatches) {
    if (m.status !== "finished" || !m.home_team_id || !m.away_team_id) continue;
    const h = init.get(m.home_team_id);
    const a = init.get(m.away_team_id);
    if (!h || !a) continue;
    h.pj++; a.pj++;
    h.gf += m.home_score; h.gc += m.away_score;
    a.gf += m.away_score; a.gc += m.home_score;
    if (m.home_score > m.away_score) { h.g++; a.p++; }
    else if (m.home_score < m.away_score) { a.g++; h.p++; }
    else { h.e++; a.e++; }
  }
  // Orden: PTS, DG, GF
  return Array.from(init.values()).sort((a, b) => {
    const pa = a.g * 3 + a.e;
    const pb = b.g * 3 + b.e;
    if (pb !== pa) return pb - pa;
    const dga = a.gf - a.gc;
    const dgb = b.gf - b.gc;
    if (dgb !== dga) return dgb - dga;
    return b.gf - a.gf;
  });
}

export function getTopScorers(events: EventRow[], players: PlayerRow[], teams: Team[]): Scorer[] {
  const teamMap = new Map(teams.map((t) => [t.id, t]));
  const playerMap = new Map(players.map((p) => [p.id, p]));
  const matchesByPlayer = new Map<string, Set<string>>();
  const goalsByPlayer = new Map<string, number>();

  for (const ev of events) {
    if (ev.type !== "goal" || !ev.player_id) continue;
    goalsByPlayer.set(ev.player_id, (goalsByPlayer.get(ev.player_id) ?? 0) + 1);
    const set = matchesByPlayer.get(ev.player_id) ?? new Set();
    set.add(ev.match_id);
    matchesByPlayer.set(ev.player_id, set);
  }

  const result: Scorer[] = [];
  for (const [pid, goals] of goalsByPlayer) {
    const p = playerMap.get(pid);
    if (!p) continue;
    const team = teamMap.get(p.team_id);
    if (!team) continue;
    result.push({
      id: p.id,
      name: p.name,
      team,
      goals,
      matches: matchesByPlayer.get(pid)?.size ?? 0,
    });
  }
  return result.sort((a, b) => b.goals - a.goals);
}

// ---------- Bundles agregados ----------

export type LeagueBundle = {
  league: LeagueRow;
  tournament: TournamentRow | null;
  teams: Team[];
  rawMatches: RawMatch[];
  matches: Match[];
  standings: StandingRow[];
};

export async function loadLeagueBundle(slug: string): Promise<LeagueBundle | null> {
  const league = await getLeagueBySlug(slug);
  if (!league) return null;

  const [tournament, teams] = await Promise.all([
    getActiveTournament(league.id),
    getLeagueTeams(league.id),
  ]);

  const teamMap = new Map(teams.map((t) => [t.id, t]));
  const rawMatches = tournament ? await getTournamentMatches(tournament.id) : [];
  const matches = rawMatches
    .map((r) => toMatch(r, teamMap))
    .filter((m): m is Match => !!m);
  const standings = getStandings(teams, rawMatches);

  return { league, tournament, teams, rawMatches, matches, standings };
}

export async function loadScorersForLeague(slug: string): Promise<Scorer[]> {
  const league = await getLeagueBySlug(slug);
  if (!league) return [];
  const tournament = await getActiveTournament(league.id);
  if (!tournament) return [];
  const [events, players, teams] = await Promise.all([
    getEventsForTournament(tournament.id),
    getPlayersForLeague(league.id),
    getLeagueTeams(league.id),
  ]);
  return getTopScorers(events, players, teams);
}

export type MatchDetail = {
  match: Match | null;
  raw: RawMatch;
  events: EventRow[];
  teamMap: Map<string, Team>;
  playerMap: Map<string, PlayerRow>;
};

export async function loadMatchDetail(matchId: string): Promise<MatchDetail | null> {
  const raw = await getMatchById(matchId);
  if (!raw) return null;

  const teamIds = [raw.home_team_id, raw.away_team_id].filter((x): x is string => !!x);
  const { data: teamsData, error: teamsErr } = await db
    .from("teams")
    .select("*")
    .in("id", teamIds);
  if (teamsErr) throw teamsErr;
  const teams: Team[] = (teamsData ?? []).map(mapTeam);
  const teamMap = new Map<string, Team>(teams.map((t) => [t.id, t]));

  const events = await getMatchEvents(matchId);
  const playerIds = Array.from(
    new Set(events.map((e) => e.player_id).filter((x): x is string => !!x)),
  );
  const players = await getPlayersByIds(playerIds);
  const playerMap = new Map(players.map((p) => [p.id, p]));

  const match = toMatch(raw, teamMap);
  return { match, raw, events, teamMap, playerMap };
}

// ---------- TanStack Query options ----------

export const leagueBundleQuery = (slug: string) => ({
  queryKey: ["league-bundle", slug] as const,
  queryFn: () => loadLeagueBundle(slug),
  staleTime: 30_000,
});

export const leagueScorersQuery = (slug: string) => ({
  queryKey: ["league-scorers", slug] as const,
  queryFn: () => loadScorersForLeague(slug),
  staleTime: 30_000,
});

export const matchDetailQuery = (matchId: string) => ({
  queryKey: ["match-detail", matchId] as const,
  queryFn: () => loadMatchDetail(matchId),
  staleTime: 30_000,
});

// ---------- Team detail ----------

export async function getTeamById(teamId: string): Promise<any | null> {
  const { data, error } = await db.from("teams").select("*").eq("id", teamId).maybeSingle();
  if (error) throw error;
  return data ?? null;
}

export async function getTeamPlayers(teamId: string): Promise<PlayerRow[]> {
  const { data, error } = await db
    .from("players")
    .select("*")
    .eq("team_id", teamId)
    .order("number", { ascending: true, nullsFirst: false });
  if (error) throw error;
  return data ?? [];
}

export async function getTeamMatchesRaw(teamId: string, tournamentId: string): Promise<RawMatch[]> {
  const { data, error } = await db
    .from("matches")
    .select("*")
    .eq("tournament_id", tournamentId)
    .or(`home_team_id.eq.${teamId},away_team_id.eq.${teamId}`)
    .order("match_date", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export type PlayerStats = {
  goals: number;
  yellow: number;
  red: number;
  fouls: number;
};

export async function getTeamPlayerStats(
  teamId: string,
  tournamentId: string,
): Promise<Map<string, PlayerStats>> {
  const matches = await getTournamentMatches(tournamentId);
  const ids = matches.map((m) => m.id);
  const stats = new Map<string, PlayerStats>();
  if (!ids.length) return stats;
  const { data, error } = await db
    .from("match_events")
    .select("type, player_id, team_id, match_id")
    .in("match_id", ids)
    .eq("team_id", teamId);
  if (error) throw error;
  for (const ev of (data ?? []) as EventRow[]) {
    if (!ev.player_id) continue;
    const s = stats.get(ev.player_id) ?? { goals: 0, yellow: 0, red: 0, fouls: 0 };
    if (ev.type === "goal") s.goals++;
    else if (ev.type === "yellow_card") s.yellow++;
    else if (ev.type === "red_card") s.red++;
    else if (ev.type === "foul") s.fouls++;
    stats.set(ev.player_id, s);
  }
  return stats;
}

export type TeamDetailBundle = {
  league: LeagueRow;
  tournament: TournamentRow | null;
  team: any;
  teamModel: Team | null;
  players: PlayerRow[];
  rawMatches: RawMatch[];
  teamMatches: Match[];
  standing: StandingRow | null;
  standingPosition: number | null;
  playerStats: Map<string, PlayerStats>;
  belongsToLeague: boolean;
  notFound: boolean;
};

export async function loadTeamDetail(
  slug: string,
  teamId: string,
): Promise<TeamDetailBundle | null> {
  const league = await getLeagueBySlug(slug);
  if (!league) return null;
  const team = await getTeamById(teamId);
  if (!team) {
    return {
      league, tournament: null, team: null, teamModel: null,
      players: [], rawMatches: [], teamMatches: [],
      standing: null, standingPosition: null,
      playerStats: new Map(), belongsToLeague: false, notFound: true,
    };
  }
  if (team.league_id !== league.id) {
    return {
      league, tournament: null, team, teamModel: mapTeam(team),
      players: [], rawMatches: [], teamMatches: [],
      standing: null, standingPosition: null,
      playerStats: new Map(), belongsToLeague: false, notFound: false,
    };
  }

  const [tournament, allTeams, players] = await Promise.all([
    getActiveTournament(league.id),
    getLeagueTeams(league.id),
    getTeamPlayers(teamId),
  ]);

  const teamMap = new Map(allTeams.map((t) => [t.id, t]));
  const rawMatches = tournament ? await getTournamentMatches(tournament.id) : [];
  const teamRawMatches = rawMatches.filter(
    (m) => m.home_team_id === teamId || m.away_team_id === teamId,
  );
  const teamMatches = teamRawMatches
    .map((r) => toMatch(r, teamMap))
    .filter((m): m is Match => !!m);

  const standings = getStandings(allTeams, rawMatches);
  const idx = standings.findIndex((s) => s.team.id === teamId);
  const standing = idx >= 0 ? standings[idx] : null;
  const standingPosition = idx >= 0 ? idx + 1 : null;

  const playerStats = tournament
    ? await getTeamPlayerStats(teamId, tournament.id)
    : new Map<string, PlayerStats>();

  return {
    league, tournament, team, teamModel: mapTeam(team),
    players, rawMatches: teamRawMatches, teamMatches,
    standing, standingPosition, playerStats,
    belongsToLeague: true, notFound: false,
  };
}

export const teamDetailQuery = (slug: string, teamId: string) => ({
  queryKey: ["team-detail", slug, teamId] as const,
  queryFn: () => loadTeamDetail(slug, teamId),
  staleTime: 30_000,
});
