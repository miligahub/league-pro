
CREATE OR REPLACE FUNCTION public.user_has_league_access(target_league_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.league_admins
    WHERE user_id = auth.uid()
      AND league_id = target_league_id
  );
$$;

REVOKE EXECUTE ON FUNCTION public.user_has_league_access(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.user_has_league_access(uuid) TO authenticated, service_role;
