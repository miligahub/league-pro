import { supabase } from "@/integrations/supabase/client";
import type { Team, Match, StandingRow, Scorer } from "@/lib/mock-data";

// Untyped table accessor — Supabase generated types are empty until we
// regenerate them. Runtime calls work fine; we shape the results manually.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db: any = supabase;

const DEFAULT_COLOR = "oklch(0.7 0.18 145)";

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
};

export async function fetchLeagueBySlug(slug: string): Promise<LeagueRow | null> {
  const { data, error } = await db.from("leagues").select("*").eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data ?? null;
}

export async function fetchActiveTournament(leagueId: string): Promise<TournamentRow | null> {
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

export async function fetchTeams(leagueId: string): Promise<Team[]> {
  const { data, error } = await db
    .from("teams")
    .select("*")
    .eq("league_id", leagueId)
    .order("name");
  if (error) throw error;
  return (data ?? []).map(mapTeam);
}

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

export async function fetchMatches(tournamentId: string): Promise<RawMatch[]> {
  const { data, error } = await db
    .from("matches")
    .select("*")
    .eq("tournament_id", tournamentId)
    .order("match_date", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export function toMatch(raw: RawMatch, teamMap: Map<string, Team>): Match | null {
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

export function buildStandings(teams: Team[], rawMatches: RawMatch[]): StandingRow[] {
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
  return Array.from(init.values());
}

export type EventRow = {
  id: string;
  match_id: string;
  player_id: string | null;
  team_id: string | null;
  type: "goal" | "yellow_card" | "red_card";
  minute: number | null;
};

export async function fetchEventsForTournament(tournamentId: string): Promise<EventRow[]> {
  const { data, error } = await db
    .from("match_events")
    .select("id, match_id, player_id, team_id, type, minute, matches!inner(tournament_id)")
    .eq("matches.tournament_id", tournamentId);
  if (error) throw error;
  return (data ?? []) as EventRow[];
}

export async function fetchEventsForMatch(matchId: string): Promise<EventRow[]> {
  const { data, error } = await db
    .from("match_events")
    .select("*")
    .eq("match_id", matchId)
    .order("minute", { ascending: true, nullsFirst: false });
  if (error) throw error;
  return data ?? [];
}

export type PlayerRow = {
  id: string;
  team_id: string;
  name: string;
  number: number | null;
  position: string | null;
};

export async function fetchPlayersForLeague(leagueId: string): Promise<PlayerRow[]> {
  const { data, error } = await db
    .from("players")
    .select("id, team_id, name, number, position, teams!inner(league_id)")
    .eq("teams.league_id", leagueId);
  if (error) throw error;
  return (data ?? []) as PlayerRow[];
}

export async function fetchPlayersByIds(ids: string[]): Promise<PlayerRow[]> {
  if (!ids.length) return [];
  const { data, error } = await db.from("players").select("*").in("id", ids);
  if (error) throw error;
  return data ?? [];
}

export function buildScorers(
  events: EventRow[],
  players: PlayerRow[],
  teams: Team[],
): Scorer[] {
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

// ---------- Aggregate queries (TanStack Query friendly) ----------

export type LeagueBundle = {
  league: LeagueRow;
  tournament: TournamentRow | null;
  teams: Team[];
  rawMatches: RawMatch[];
  matches: Match[];
  standings: StandingRow[];
};

export async function loadLeagueBundle(slug: string): Promise<LeagueBundle | null> {
  const league = await fetchLeagueBySlug(slug);
  if (!league) return null;
  const tournament = await fetchActiveTournament(league.id);
  const teams = await fetchTeams(league.id);
  const teamMap = new Map(teams.map((t) => [t.id, t]));
  const rawMatches = tournament ? await fetchMatches(tournament.id) : [];
  const matches = rawMatches.map((r) => toMatch(r, teamMap)).filter((m): m is Match => !!m);
  const standings = buildStandings(teams, rawMatches);
  return { league, tournament, teams, rawMatches, matches, standings };
}

export async function loadScorersForLeague(slug: string): Promise<Scorer[]> {
  const league = await fetchLeagueBySlug(slug);
  if (!league) return [];
  const tournament = await fetchActiveTournament(league.id);
  if (!tournament) return [];
  const [events, players, teams] = await Promise.all([
    fetchEventsForTournament(tournament.id),
    fetchPlayersForLeague(league.id),
    fetchTeams(league.id),
  ]);
  return buildScorers(events, players, teams);
}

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
  queryFn: async () => {
    const { data: m, error } = await db.from("matches").select("*").eq("id", matchId).maybeSingle();
    if (error) throw error;
    if (!m) return null;
    const teamIds = [m.home_team_id, m.away_team_id].filter(Boolean);
    const { data: teamsData } = await db.from("teams").select("*").in("id", teamIds);
    const teams: Team[] = (teamsData ?? []).map(mapTeam);
    const teamMap = new Map<string, Team>(teams.map((t: Team) => [t.id, t] as const));
    const match = toMatch(m as RawMatch, teamMap);
    const events = await fetchEventsForMatch(matchId);
    const playerIds = Array.from(new Set(events.map((e) => e.player_id).filter((x): x is string => !!x)));
    const players = await fetchPlayersByIds(playerIds);
    const playerMap = new Map(players.map((p) => [p.id, p]));
    return { match, raw: m as RawMatch, events, teamMap, playerMap };
  },
  staleTime: 30_000,
});
