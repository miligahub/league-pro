
CREATE TABLE public.league_admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  league_id uuid NOT NULL REFERENCES public.leagues(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'owner',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT league_admins_user_league_unique UNIQUE (user_id, league_id),
  CONSTRAINT league_admins_role_check CHECK (role IN ('owner', 'admin'))
);

CREATE INDEX idx_league_admins_user_id ON public.league_admins(user_id);
CREATE INDEX idx_league_admins_league_id ON public.league_admins(league_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.league_admins TO authenticated;
GRANT ALL ON public.league_admins TO service_role;

ALTER TABLE public.league_admins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own league admin rows"
ON public.league_admins
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.user_has_league_access(target_league_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.league_admins
    WHERE user_id = auth.uid()
      AND league_id = target_league_id
  );
$$;
