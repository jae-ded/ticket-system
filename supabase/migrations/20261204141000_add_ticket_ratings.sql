-- Add client star ratings (1-5) to tickets for resolved ticket feedback
-- and per-system Hall of Fame ratings.

ALTER TABLE public.tickets
  ADD COLUMN IF NOT EXISTS rating smallint CHECK (rating >= 1 AND rating <= 5),
  ADD COLUMN IF NOT EXISTS rated_at timestamptz;

CREATE INDEX IF NOT EXISTS idx_tickets_unrated_resolved_client
  ON public.tickets (client_id, updated_at)
  WHERE status = 'RESOLVED' AND rating IS NULL;

CREATE OR REPLACE FUNCTION public.submit_ticket_rating(
  target_ticket_id uuid,
  new_rating smallint
)
RETURNS TABLE (
  id uuid,
  rating smallint,
  rated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'auth', 'extensions'
AS $function$
BEGIN
  IF new_rating IS NULL OR new_rating < 1 OR new_rating > 5 THEN
    RAISE EXCEPTION 'Rating must be between 1 and 5' USING ERRCODE = '22023';
  END IF;

  RETURN QUERY
  UPDATE public.tickets AS t
  SET rating = new_rating,
      rated_at = now()
  WHERE t.id = target_ticket_id
    AND t.client_id = (SELECT auth.uid())
    AND t.status = 'RESOLVED'
    AND t.rating IS NULL
  RETURNING t.id, t.rating, t.rated_at;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.submit_ticket_rating(uuid, smallint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_ticket_rating(uuid, smallint) TO authenticated, service_role;
