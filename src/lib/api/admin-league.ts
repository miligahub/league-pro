// Capa centralizada de acceso a datos del panel admin.
// Todas las mutaciones de teams/players viven aquí.
// RLS garantiza que el usuario solo puede tocar su liga.

import { supabase } from "@/integrations/supabase/client";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db: any = supabase;

// ---------- Tipos ----------

export type AdminTeam = {
  id: string;
  league_id: string;
  name: string;
  short_name: string | null;
  color: string | null;
  logo_url: string | null;
};

export type AdminPlayer = {
  id: string;
  team_id: string;
  name: string;
  number: number | null;
  position: string | null;
  photo_url: string | null;
};

export type TeamInput = {
  league_id: string;
  name: string;
  short_name?: string | null;
  color?: string | null;
  logo_url?: string | null;
};

export type TeamUpdate = Partial<Omit<TeamInput, "league_id">>;

export type PlayerInput = {
  team_id: string;
  name: string;
  number?: number | null;
  position?: string | null;
  photo_url?: string | null;
};

export type PlayerUpdate = Partial<PlayerInput>;

// ---------- Equipos ----------

export async function getAdminTeams(leagueId: string): Promise<AdminTeam[]> {
  const { data, error } = await db
    .from("teams")
    .select("id, league_id, name, short_name, color, logo_url")
    .eq("league_id", leagueId)
    .order("name");
  if (error) throw error;
  return data ?? [];
}

export async function createTeam(payload: TeamInput): Promise<AdminTeam> {
  const { data, error } = await db.from("teams").insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateTeam(teamId: string, payload: TeamUpdate): Promise<AdminTeam> {
  const { data, error } = await db
    .from("teams")
    .update(payload)
    .eq("id", teamId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTeam(teamId: string): Promise<void> {
  const { error } = await db.from("teams").delete().eq("id", teamId);
  if (error) throw error;
}

// ---------- Jugadores ----------

export async function getAdminPlayers(leagueId: string): Promise<AdminPlayer[]> {
  // Filtrar por liga vía join. Fallback en dos pasos si PostgREST no resuelve.
  const { data, error } = await db
    .from("players")
    .select("id, team_id, name, number, position, photo_url, teams!inner(league_id)")
    .eq("teams.league_id", leagueId)
    .order("name");
  if (error) {
    const teams = await getAdminTeams(leagueId);
    const ids = teams.map((t) => t.id);
    if (!ids.length) return [];
    const r = await db
      .from("players")
      .select("id, team_id, name, number, position, photo_url")
      .in("team_id", ids)
      .order("name");
    if (r.error) throw r.error;
    return r.data ?? [];
  }
  // Quitamos el embed antes de devolver.
  return (data ?? []).map((p: AdminPlayer & { teams?: unknown }) => {
    const { teams: _t, ...rest } = p;
    return rest;
  });
}

export async function getPlayersByTeam(teamId: string): Promise<AdminPlayer[]> {
  const { data, error } = await db
    .from("players")
    .select("id, team_id, name, number, position, photo_url")
    .eq("team_id", teamId)
    .order("number", { nullsFirst: false });
  if (error) throw error;
  return data ?? [];
}

export async function createPlayer(payload: PlayerInput): Promise<AdminPlayer> {
  const { data, error } = await db.from("players").insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updatePlayer(playerId: string, payload: PlayerUpdate): Promise<AdminPlayer> {
  const { data, error } = await db
    .from("players")
    .update(payload)
    .eq("id", playerId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deletePlayer(playerId: string): Promise<void> {
  const { error } = await db.from("players").delete().eq("id", playerId);
  if (error) throw error;
}

// ---------- Query keys ----------

export const adminTeamsKey = (leagueId: string) => ["admin-teams", leagueId] as const;
export const adminPlayersKey = (leagueId: string) => ["admin-players", leagueId] as const;

// ---------- Torneos ----------

export type AdminTournament = {
  id: string;
  league_id: string;
  name: string;
  season: string | null;
  active: boolean;
  playoff_slots: number;
  relegation_slots: number;
};

const TOURNAMENT_COLS =
  "id, league_id, name, season, active, playoff_slots, relegation_slots";

export async function getAdminTournaments(leagueId: string): Promise<AdminTournament[]> {
  const { data, error } = await db
    .from("tournaments")
    .select(TOURNAMENT_COLS)
    .eq("league_id", leagueId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getAdminActiveTournament(
  leagueId: string,
): Promise<AdminTournament | null> {
  const { data, error } = await db
    .from("tournaments")
    .select(TOURNAMENT_COLS)
    .eq("league_id", leagueId)
    .eq("active", true)
    .limit(1);
  if (error) throw error;
  return (data && data[0]) || null;
}

export type TournamentUpdate = Partial<{
  name: string;
  season: string | null;
  active: boolean;
  playoff_slots: number;
  relegation_slots: number;
}>;

export async function updateTournament(
  tournamentId: string,
  payload: TournamentUpdate,
): Promise<AdminTournament> {
  const { data, error } = await db
    .from("tournaments")
    .update(payload)
    .eq("id", tournamentId)
    .select(TOURNAMENT_COLS)
    .single();
  if (error) throw error;
  return data;
}

// ---------- Partidos ----------

export type MatchStatus = "scheduled" | "live" | "finished" | "postponed";

export type AdminMatch = {
  id: string;
  tournament_id: string;
  home_team_id: string | null;
  away_team_id: string | null;
  match_date: string | null;
  status: MatchStatus;
  home_score: number;
  away_score: number;
  jornada: number | null;
  venue: string | null;
};

export type MatchInput = {
  tournament_id: string;
  home_team_id: string;
  away_team_id: string;
  match_date: string; // ISO
  status: MatchStatus;
  home_score: number;
  away_score: number;
  jornada: number | null;
  venue: string | null;
};

export type MatchUpdate = Partial<Omit<MatchInput, "tournament_id">>;

const MATCH_COLS =
  "id, tournament_id, home_team_id, away_team_id, match_date, status, home_score, away_score, jornada, venue";

export async function getAdminMatches(tournamentId: string): Promise<AdminMatch[]> {
  const { data, error } = await db
    .from("matches")
    .select(MATCH_COLS)
    .eq("tournament_id", tournamentId)
    .order("jornada", { ascending: true, nullsFirst: false })
    .order("match_date", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createMatch(payload: MatchInput): Promise<AdminMatch> {
  const { data, error } = await db.from("matches").insert(payload).select(MATCH_COLS).single();
  if (error) throw error;
  return data;
}

export async function updateMatch(matchId: string, payload: MatchUpdate): Promise<AdminMatch> {
  const { data, error } = await db
    .from("matches")
    .update(payload)
    .eq("id", matchId)
    .select(MATCH_COLS)
    .single();
  if (error) throw error;
  return data;
}

export async function deleteMatch(matchId: string): Promise<void> {
  const { error } = await db.from("matches").delete().eq("id", matchId);
  if (error) throw error;
}

// ---------- Query keys (extras) ----------

export const adminTournamentsKey = (leagueId: string) =>
  ["admin-tournaments", leagueId] as const;
export const adminActiveTournamentKey = (leagueId: string) =>
  ["admin-active-tournament", leagueId] as const;
export const adminMatchesKey = (tournamentId: string) =>
  ["admin-matches", tournamentId] as const;

// ---------- Eventos de partido ----------

export type MatchEventType = "goal" | "yellow_card" | "red_card" | "foul";

export type AdminMatchEvent = {
  id: string;
  match_id: string;
  player_id: string | null;
  team_id: string | null;
  type: MatchEventType;
  minute: number | null;
  description: string | null;
  notes: string | null;
};

export type MatchEventInput = {
  match_id: string;
  team_id: string;
  player_id: string | null;
  type: MatchEventType;
  minute: number;
  description?: string | null;
  notes?: string | null;
};

export type MatchEventUpdate = Partial<Omit<MatchEventInput, "match_id">>;

const EVENT_COLS =
  "id, match_id, player_id, team_id, type, minute, description, notes";

export async function getMatchEvents(matchId: string): Promise<AdminMatchEvent[]> {
  const { data, error } = await db
    .from("match_events")
    .select(EVENT_COLS)
    .eq("match_id", matchId)
    .order("minute", { ascending: true, nullsFirst: false });
  if (error) throw error;
  return data ?? [];
}

export async function getAdminMatchById(matchId: string): Promise<AdminMatch | null> {
  const { data, error } = await db
    .from("matches")
    .select(MATCH_COLS)
    .eq("id", matchId)
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

export async function createMatchEvent(payload: MatchEventInput): Promise<AdminMatchEvent> {
  const { data, error } = await db
    .from("match_events")
    .insert(payload)
    .select(EVENT_COLS)
    .single();
  if (error) throw error;
  return data;
}

export async function updateMatchEvent(
  eventId: string,
  payload: MatchEventUpdate,
): Promise<AdminMatchEvent> {
  const { data, error } = await db
    .from("match_events")
    .update(payload)
    .eq("id", eventId)
    .select(EVENT_COLS)
    .single();
  if (error) throw error;
  return data;
}

export async function deleteMatchEvent(eventId: string): Promise<void> {
  const { error } = await db.from("match_events").delete().eq("id", eventId);
  if (error) throw error;
}

export const adminMatchKey = (matchId: string) => ["admin-match", matchId] as const;
export const adminMatchEventsKey = (matchId: string) =>
  ["admin-match-events", matchId] as const;
