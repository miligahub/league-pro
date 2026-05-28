
ALTER TABLE public.tournaments
  ADD COLUMN IF NOT EXISTS playoff_slots integer NOT NULL DEFAULT 4,
  ADD COLUMN IF NOT EXISTS relegation_slots integer NOT NULL DEFAULT 0;

ALTER TABLE public.tournaments
  ADD CONSTRAINT tournaments_playoff_slots_nonneg CHECK (playoff_slots >= 0),
  ADD CONSTRAINT tournaments_relegation_slots_nonneg CHECK (relegation_slots >= 0);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.tournaments TO authenticated;
GRANT ALL ON public.tournaments TO service_role;

CREATE POLICY "League admins can insert tournaments"
  ON public.tournaments FOR INSERT TO authenticated
  WITH CHECK (public.user_has_league_access(league_id));

CREATE POLICY "League admins can update tournaments"
  ON public.tournaments FOR UPDATE TO authenticated
  USING (public.user_has_league_access(league_id))
  WITH CHECK (public.user_has_league_access(league_id));

CREATE POLICY "League admins can delete tournaments"
  ON public.tournaments FOR DELETE TO authenticated
  USING (public.user_has_league_access(league_id));
