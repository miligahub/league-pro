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
