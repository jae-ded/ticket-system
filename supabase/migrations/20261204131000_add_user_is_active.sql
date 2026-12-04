-- Add is_active flag to profiles so Admins can activate/deactivate user login
-- without deleting any user data or freeing their email for re-registration.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

CREATE OR REPLACE FUNCTION public.admin_set_user_active(
  target_user_id uuid,
  new_is_active boolean
)
RETURNS SETOF public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'auth', 'extensions'
AS $function$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = (SELECT auth.uid()) AND role = 'ADMIN'
  ) THEN
    RAISE EXCEPTION 'Only an admin can change user account status' USING ERRCODE = '42501';
  END IF;

  IF target_user_id = (SELECT auth.uid()) AND NOT new_is_active THEN
    RAISE EXCEPTION 'You cannot deactivate your own admin account' USING ERRCODE = 'P0001';
  END IF;

  RETURN QUERY
  UPDATE public.profiles
  SET is_active = new_is_active,
      updated_at = now()
  WHERE id = target_user_id
  RETURNING *;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.admin_set_user_active(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_user_active(uuid, boolean) TO authenticated, service_role;
