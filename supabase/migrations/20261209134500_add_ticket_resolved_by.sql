-- Track which staff user (e.g., TECH support member) resolved a ticket
-- so Top Rated credits stars to the specific resolver.

ALTER TABLE public.tickets
  ADD COLUMN IF NOT EXISTS resolved_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_tickets_resolved_by_rated
  ON public.tickets (resolved_by, rated_at)
  WHERE rating IS NOT NULL;
