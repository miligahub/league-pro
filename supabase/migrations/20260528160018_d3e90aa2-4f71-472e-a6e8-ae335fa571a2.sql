
REVOKE ALL ON FUNCTION public.sync_match_scores(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.trg_sync_match_scores() FROM PUBLIC, anon, authenticated;
