
-- Grant write access for matches to authenticated (RLS will gate per league)
GRANT SELECT, INSERT, UPDATE, DELETE ON public.matches TO authenticated;
GRANT ALL ON public.matches TO service_role;

-- Helper: check tournament belongs to a league the user admins
CREATE POLICY "League admins can insert matches"
ON public.matches
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.tournaments t
    WHERE t.id = matches.tournament_id
      AND public.user_has_league_access(t.league_id)
  )
);

CREATE POLICY "League admins can update matches"
ON public.matches
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.tournaments t
    WHERE t.id = matches.tournament_id
      AND public.user_has_league_access(t.league_id)
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.tournaments t
    WHERE t.id = matches.tournament_id
      AND public.user_has_league_access(t.league_id)
  )
);

CREATE POLICY "League admins can delete matches"
ON public.matches
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.tournaments t
    WHERE t.id = matches.tournament_id
      AND public.user_has_league_access(t.league_id)
  )
);
