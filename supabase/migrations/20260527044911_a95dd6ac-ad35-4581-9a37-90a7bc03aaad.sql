
-- =========================
-- TABLES
-- =========================
CREATE TABLE public.leagues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  logo_url text,
  primary_color text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.tournaments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  league_id uuid NOT NULL REFERENCES public.leagues(id) ON DELETE CASCADE,
  name text NOT NULL,
  season text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  league_id uuid NOT NULL REFERENCES public.leagues(id) ON DELETE CASCADE,
  name text NOT NULL,
  logo_url text,
  short_name text,
  color text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  name text NOT NULL,
  number integer,
  position text,
  photo_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  home_team_id uuid REFERENCES public.teams(id),
  away_team_id uuid REFERENCES public.teams(id),
  match_date timestamptz,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','live','finished','postponed')),
  home_score integer NOT NULL DEFAULT 0,
  away_score integer NOT NULL DEFAULT 0,
  jornada integer,
  venue text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.match_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  player_id uuid REFERENCES public.players(id),
  team_id uuid REFERENCES public.teams(id),
  type text NOT NULL CHECK (type IN ('goal','yellow_card','red_card')),
  minute integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_tournaments_league ON public.tournaments(league_id);
CREATE INDEX idx_teams_league ON public.teams(league_id);
CREATE INDEX idx_players_team ON public.players(team_id);
CREATE INDEX idx_matches_tournament ON public.matches(tournament_id);
CREATE INDEX idx_match_events_match ON public.match_events(match_id);
CREATE INDEX idx_match_events_player ON public.match_events(player_id);

-- =========================
-- GRANTS (Data API)
-- =========================
GRANT SELECT ON public.leagues TO anon, authenticated;
GRANT ALL ON public.leagues TO service_role;

GRANT SELECT ON public.tournaments TO anon, authenticated;
GRANT ALL ON public.tournaments TO service_role;

GRANT SELECT ON public.teams TO anon, authenticated;
GRANT ALL ON public.teams TO service_role;

GRANT SELECT ON public.players TO anon, authenticated;
GRANT ALL ON public.players TO service_role;

GRANT SELECT ON public.matches TO anon, authenticated;
GRANT ALL ON public.matches TO service_role;

GRANT SELECT ON public.match_events TO anon, authenticated;
GRANT ALL ON public.match_events TO service_role;

-- =========================
-- RLS
-- =========================
ALTER TABLE public.leagues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_events ENABLE ROW LEVEL SECURITY;

-- Public read policies (temporary, admin write policies will come later)
CREATE POLICY "Public read leagues" ON public.leagues FOR SELECT USING (true);
CREATE POLICY "Public read tournaments" ON public.tournaments FOR SELECT USING (true);
CREATE POLICY "Public read teams" ON public.teams FOR SELECT USING (true);
CREATE POLICY "Public read players" ON public.players FOR SELECT USING (true);
CREATE POLICY "Public read matches" ON public.matches FOR SELECT USING (true);
CREATE POLICY "Public read match_events" ON public.match_events FOR SELECT USING (true);

-- =========================
-- SEED DEMO DATA
-- =========================
DO $$
DECLARE
  v_league_id uuid;
  v_tournament_id uuid;
  v_t1 uuid; v_t2 uuid; v_t3 uuid; v_t4 uuid; v_t5 uuid; v_t6 uuid;
  v_m_id uuid;
  v_p_t1_1 uuid; v_p_t1_2 uuid;
  v_p_t2_1 uuid; v_p_t2_2 uuid;
  v_p_t3_1 uuid; v_p_t4_1 uuid;
  v_p_t5_1 uuid; v_p_t6_1 uuid;
BEGIN
  INSERT INTO public.leagues (name, slug, primary_color)
  VALUES ('Liga Demo', 'demo', '#22c55e')
  RETURNING id INTO v_league_id;

  INSERT INTO public.tournaments (league_id, name, season, active)
  VALUES (v_league_id, 'Clausura 2026', '2025-2026', true)
  RETURNING id INTO v_tournament_id;

  INSERT INTO public.teams (league_id, name, short_name, color) VALUES
    (v_league_id, 'Real Barrio', 'RBA', '#ef4444') RETURNING id INTO v_t1;
  INSERT INTO public.teams (league_id, name, short_name, color) VALUES
    (v_league_id, 'Atlético Norte', 'ATN', '#3b82f6') RETURNING id INTO v_t2;
  INSERT INTO public.teams (league_id, name, short_name, color) VALUES
    (v_league_id, 'Deportivo Sur', 'DSU', '#f59e0b') RETURNING id INTO v_t3;
  INSERT INTO public.teams (league_id, name, short_name, color) VALUES
    (v_league_id, 'Club Centro', 'CCE', '#8b5cf6') RETURNING id INTO v_t4;
  INSERT INTO public.teams (league_id, name, short_name, color) VALUES
    (v_league_id, 'Unión FC', 'UFC', '#10b981') RETURNING id INTO v_t5;
  INSERT INTO public.teams (league_id, name, short_name, color) VALUES
    (v_league_id, 'Independiente', 'IND', '#ec4899') RETURNING id INTO v_t6;

  -- Players
  INSERT INTO public.players (team_id, name, number, position) VALUES
    (v_t1, 'Carlos Méndez', 9, 'DEL') RETURNING id INTO v_p_t1_1;
  INSERT INTO public.players (team_id, name, number, position) VALUES
    (v_t1, 'Luis Romero', 10, 'MED') RETURNING id INTO v_p_t1_2;
  INSERT INTO public.players (team_id, name, number, position) VALUES
    (v_t2, 'Diego Salas', 7, 'DEL') RETURNING id INTO v_p_t2_1;
  INSERT INTO public.players (team_id, name, number, position) VALUES
    (v_t2, 'Mario Acuña', 11, 'MED') RETURNING id INTO v_p_t2_2;
  INSERT INTO public.players (team_id, name, number, position) VALUES
    (v_t3, 'Jorge Vidal', 9, 'DEL') RETURNING id INTO v_p_t3_1;
  INSERT INTO public.players (team_id, name, number, position) VALUES
    (v_t4, 'Pablo Ortega', 10, 'DEL') RETURNING id INTO v_p_t4_1;
  INSERT INTO public.players (team_id, name, number, position) VALUES
    (v_t5, 'Andrés Pino', 8, 'DEL') RETURNING id INTO v_p_t5_1;
  INSERT INTO public.players (team_id, name, number, position) VALUES
    (v_t6, 'Sebastián Torres', 9, 'DEL') RETURNING id INTO v_p_t6_1;

  -- More squad fill
  INSERT INTO public.players (team_id, name, number, position)
  SELECT t.id, 'Jugador ' || g, g, CASE WHEN g<=4 THEN 'DEF' WHEN g<=8 THEN 'MED' ELSE 'DEL' END
  FROM public.teams t, generate_series(1,10) g
  WHERE t.league_id = v_league_id;

  -- Finished matches (jornada 1 & 2)
  INSERT INTO public.matches (tournament_id, home_team_id, away_team_id, match_date, status, home_score, away_score, jornada)
  VALUES (v_tournament_id, v_t1, v_t2, now() - interval '14 days', 'finished', 3, 1, 1) RETURNING id INTO v_m_id;
  INSERT INTO public.match_events (match_id, player_id, team_id, type, minute) VALUES
    (v_m_id, v_p_t1_1, v_t1, 'goal', 12),
    (v_m_id, v_p_t1_1, v_t1, 'goal', 34),
    (v_m_id, v_p_t1_2, v_t1, 'goal', 67),
    (v_m_id, v_p_t2_1, v_t2, 'goal', 80),
    (v_m_id, v_p_t2_2, v_t2, 'yellow_card', 55);

  INSERT INTO public.matches (tournament_id, home_team_id, away_team_id, match_date, status, home_score, away_score, jornada)
  VALUES (v_tournament_id, v_t3, v_t4, now() - interval '13 days', 'finished', 2, 2, 1) RETURNING id INTO v_m_id;
  INSERT INTO public.match_events (match_id, player_id, team_id, type, minute) VALUES
    (v_m_id, v_p_t3_1, v_t3, 'goal', 20),
    (v_m_id, v_p_t3_1, v_t3, 'goal', 70),
    (v_m_id, v_p_t4_1, v_t4, 'goal', 45),
    (v_m_id, v_p_t4_1, v_t4, 'goal', 88);

  INSERT INTO public.matches (tournament_id, home_team_id, away_team_id, match_date, status, home_score, away_score, jornada)
  VALUES (v_tournament_id, v_t5, v_t6, now() - interval '13 days', 'finished', 1, 0, 1) RETURNING id INTO v_m_id;
  INSERT INTO public.match_events (match_id, player_id, team_id, type, minute) VALUES
    (v_m_id, v_p_t5_1, v_t5, 'goal', 55),
    (v_m_id, v_p_t6_1, v_t6, 'red_card', 78);

  INSERT INTO public.matches (tournament_id, home_team_id, away_team_id, match_date, status, home_score, away_score, jornada)
  VALUES (v_tournament_id, v_t2, v_t3, now() - interval '7 days', 'finished', 2, 0, 2) RETURNING id INTO v_m_id;
  INSERT INTO public.match_events (match_id, player_id, team_id, type, minute) VALUES
    (v_m_id, v_p_t2_1, v_t2, 'goal', 22),
    (v_m_id, v_p_t2_2, v_t2, 'goal', 64);

  INSERT INTO public.matches (tournament_id, home_team_id, away_team_id, match_date, status, home_score, away_score, jornada)
  VALUES (v_tournament_id, v_t4, v_t5, now() - interval '7 days', 'finished', 0, 3, 2) RETURNING id INTO v_m_id;
  INSERT INTO public.match_events (match_id, player_id, team_id, type, minute) VALUES
    (v_m_id, v_p_t5_1, v_t5, 'goal', 15),
    (v_m_id, v_p_t5_1, v_t5, 'goal', 50),
    (v_m_id, v_p_t5_1, v_t5, 'goal', 75);

  INSERT INTO public.matches (tournament_id, home_team_id, away_team_id, match_date, status, home_score, away_score, jornada)
  VALUES (v_tournament_id, v_t6, v_t1, now() - interval '6 days', 'finished', 1, 1, 2) RETURNING id INTO v_m_id;
  INSERT INTO public.match_events (match_id, player_id, team_id, type, minute) VALUES
    (v_m_id, v_p_t6_1, v_t6, 'goal', 33),
    (v_m_id, v_p_t1_1, v_t1, 'goal', 89);

  -- Scheduled matches (jornada 3)
  INSERT INTO public.matches (tournament_id, home_team_id, away_team_id, match_date, status, jornada, venue)
  VALUES (v_tournament_id, v_t1, v_t3, now() + interval '3 days', 'scheduled', 3, 'Cancha Municipal');
  INSERT INTO public.matches (tournament_id, home_team_id, away_team_id, match_date, status, jornada, venue)
  VALUES (v_tournament_id, v_t2, v_t4, now() + interval '3 days', 'scheduled', 3, 'Estadio Norte');
  INSERT INTO public.matches (tournament_id, home_team_id, away_team_id, match_date, status, jornada, venue)
  VALUES (v_tournament_id, v_t5, v_t6, now() + interval '4 days', 'scheduled', 3, 'Cancha 2');
END $$;
