
-- 1. Columnas nuevas
ALTER TABLE public.match_events
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS notes text;

-- 2. Actualizar constraint de type
ALTER TABLE public.match_events DROP CONSTRAINT IF EXISTS match_events_type_check;
ALTER TABLE public.match_events
  ADD CONSTRAINT match_events_type_check
  CHECK (type IN ('goal','yellow_card','red_card','foul'));

-- 3. RLS escritura: solo admins de la liga dueña del partido
GRANT SELECT, INSERT, UPDATE, DELETE ON public.match_events TO authenticated;
GRANT ALL ON public.match_events TO service_role;

DROP POLICY IF EXISTS "League admins can insert match_events" ON public.match_events;
CREATE POLICY "League admins can insert match_events"
ON public.match_events FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.matches m
    JOIN public.tournaments t ON t.id = m.tournament_id
    WHERE m.id = match_events.match_id
      AND public.user_has_league_access(t.league_id)
  )
);

DROP POLICY IF EXISTS "League admins can update match_events" ON public.match_events;
CREATE POLICY "League admins can update match_events"
ON public.match_events FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.matches m
    JOIN public.tournaments t ON t.id = m.tournament_id
    WHERE m.id = match_events.match_id
      AND public.user_has_league_access(t.league_id)
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.matches m
    JOIN public.tournaments t ON t.id = m.tournament_id
    WHERE m.id = match_events.match_id
      AND public.user_has_league_access(t.league_id)
  )
);

DROP POLICY IF EXISTS "League admins can delete match_events" ON public.match_events;
CREATE POLICY "League admins can delete match_events"
ON public.match_events FOR DELETE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.matches m
    JOIN public.tournaments t ON t.id = m.tournament_id
    WHERE m.id = match_events.match_id
      AND public.user_has_league_access(t.league_id)
  )
);

-- 4. Recalcular marcador automáticamente desde eventos goal
CREATE OR REPLACE FUNCTION public.sync_match_scores(p_match_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.matches m SET
    home_score = COALESCE((
      SELECT count(*) FROM public.match_events e
      WHERE e.match_id = m.id AND e.type='goal' AND e.team_id = m.home_team_id
    ), 0),
    away_score = COALESCE((
      SELECT count(*) FROM public.match_events e
      WHERE e.match_id = m.id AND e.type='goal' AND e.team_id = m.away_team_id
    ), 0)
  WHERE m.id = p_match_id;
$$;

CREATE OR REPLACE FUNCTION public.trg_sync_match_scores()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM public.sync_match_scores(OLD.match_id);
    RETURN OLD;
  END IF;
  PERFORM public.sync_match_scores(NEW.match_id);
  IF TG_OP = 'UPDATE' AND OLD.match_id IS DISTINCT FROM NEW.match_id THEN
    PERFORM public.sync_match_scores(OLD.match_id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS match_events_sync_scores ON public.match_events;
CREATE TRIGGER match_events_sync_scores
AFTER INSERT OR UPDATE OR DELETE ON public.match_events
FOR EACH ROW EXECUTE FUNCTION public.trg_sync_match_scores();
