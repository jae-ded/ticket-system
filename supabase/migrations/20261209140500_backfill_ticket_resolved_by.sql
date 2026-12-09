-- Backfill resolved_by for previously resolved tickets (safe & idempotent for both Dev and Live DBs).
-- Priority 1: actor_id from the RESOLVED notification in public.notifications.
-- Priority 2: latest staff commenter (preferring TECH) in public.ticket_comments.

UPDATE public.tickets AS t
SET resolved_by = sub.actor_id
FROM (
  SELECT DISTINCT ON (n.ticket_id)
    n.ticket_id,
    n.actor_id
  FROM public.notifications AS n
  INNER JOIN public.profiles AS p ON p.id = n.actor_id
  WHERE n.ticket_id IS NOT NULL
    AND n.actor_id IS NOT NULL
    AND p.role IN ('TECH', 'PM', 'DEV', 'ADMIN')
    AND (
      n.ticket_status = 'RESOLVED'
      OR lower(coalesce(n.message, '')) LIKE '%resolved%'
    )
  ORDER BY
    n.ticket_id,
    (n.ticket_status = 'RESOLVED') DESC,
    n.created_at DESC
) AS sub
WHERE t.id = sub.ticket_id
  AND t.status = 'RESOLVED'
  AND t.resolved_by IS NULL;

UPDATE public.tickets AS t
SET resolved_by = sub.user_id
FROM (
  SELECT DISTINCT ON (tc.ticket_id)
    tc.ticket_id,
    tc.user_id
  FROM public.ticket_comments AS tc
  INNER JOIN public.profiles AS p ON p.id = tc.user_id
  WHERE p.role IN ('TECH', 'PM', 'DEV', 'ADMIN')
  ORDER BY
    tc.ticket_id,
    (p.role = 'TECH') DESC,
    tc.created_at DESC
) AS sub
WHERE t.id = sub.ticket_id
  AND t.status = 'RESOLVED'
  AND t.resolved_by IS NULL;
