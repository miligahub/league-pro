
-- TEAMS: write policies scoped to admin's leagues
CREATE POLICY "League admins can insert teams"
ON public.teams FOR INSERT TO authenticated
WITH CHECK (public.user_has_league_access(league_id));

CREATE POLICY "League admins can update teams"
ON public.teams FOR UPDATE TO authenticated
USING (public.user_has_league_access(league_id))
WITH CHECK (public.user_has_league_access(league_id));

CREATE POLICY "League admins can delete teams"
ON public.teams FOR DELETE TO authenticated
USING (public.user_has_league_access(league_id));

-- PLAYERS: write policies scoped via team -> league
CREATE POLICY "League admins can insert players"
ON public.players FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.teams t
    WHERE t.id = players.team_id
      AND public.user_has_league_access(t.league_id)
  )
);

CREATE POLICY "League admins can update players"
ON public.players FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.teams t
    WHERE t.id = players.team_id
      AND public.user_has_league_access(t.league_id)
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.teams t
    WHERE t.id = players.team_id
      AND public.user_has_league_access(t.league_id)
  )
);

CREATE POLICY "League admins can delete players"
ON public.players FOR DELETE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.teams t
    WHERE t.id = players.team_id
      AND public.user_has_league_access(t.league_id)
  )
);

-- Ensure authenticated role can perform writes (RLS still gates rows)
GRANT INSERT, UPDATE, DELETE ON public.teams TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.players TO authenticated;
