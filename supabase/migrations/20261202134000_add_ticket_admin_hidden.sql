-- Add admin-only ticket visibility flag to public.tickets
ALTER TABLE public.tickets
  ADD COLUMN IF NOT EXISTS is_hidden_for_admin BOOLEAN NOT NULL DEFAULT FALSE;

-- Partial index to keep admin-filtered queries fast
CREATE INDEX IF NOT EXISTS idx_tickets_hidden_for_admin
  ON public.tickets (is_hidden_for_admin)
  WHERE is_hidden_for_admin = TRUE;
