import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { LeagueRow } from "@/lib/api/public-league";

export type AdminLeague = {
  league: LeagueRow;
  role: string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db: any = supabase;

async function fetchAdminLeague(userId: string): Promise<AdminLeague | null> {
  const { data: rows, error } = await db
    .from("league_admins")
    .select("role, league_id, leagues:league_id ( id, name, slug, logo_url, primary_color )")
    .eq("user_id", userId)
    .limit(1);

  if (error) throw error;
  if (!rows || rows.length === 0) return null;

  const row = rows[0];
  // Si el embed no resolvió (sin FK declarada en PostgREST), traer la liga aparte.
  let league: LeagueRow | null = row.leagues ?? null;
  if (!league && row.league_id) {
    const { data: l } = await db
      .from("leagues")
      .select("id, name, slug, logo_url, primary_color")
      .eq("id", row.league_id)
      .maybeSingle();
    league = l ?? null;
  }
  if (!league) return null;
  return { league, role: row.role };
}

export function useAdminLeague() {
  const { user, loading: authLoading } = useAuth();
  const query = useQuery({
    queryKey: ["admin-league", user?.id],
    queryFn: () => fetchAdminLeague(user!.id),
    enabled: !!user,
    staleTime: 60_000,
  });

  return {
    data: query.data ?? null,
    league: query.data?.league ?? null,
    role: query.data?.role ?? null,
    loading: authLoading || (query.isLoading && !!user),
    error: query.error as Error | null,
  };
}
