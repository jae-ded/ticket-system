-- Migration: Add Tech Chat (tech_chat_messages, tech_chat_enabled, RLS, and Realtime)
-- Allowed roles: TECH and ADMIN only (matching PM Chat and Dev Chat architecture).

-- 1. Create tech_chat_messages table with full feature parity (pins, soft delete, replies, edits)
CREATE TABLE IF NOT EXISTS public.tech_chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message text NOT NULL,
  attachments jsonb DEFAULT '[]'::jsonb,
  is_pinned boolean DEFAULT false,
  pinned_at timestamptz,
  pinned_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_deleted boolean DEFAULT false,
  deleted_at timestamptz,
  deleted_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  reply_to_id uuid REFERENCES public.tech_chat_messages(id) ON DELETE SET NULL,
  is_edited boolean DEFAULT false,
  edited_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- 2. Add tech_chat_enabled to group_chat_settings
ALTER TABLE public.group_chat_settings
  ADD COLUMN IF NOT EXISTS tech_chat_enabled boolean DEFAULT true;

UPDATE public.group_chat_settings
SET tech_chat_enabled = true
WHERE tech_chat_enabled IS NULL;

-- 3. Performance indexes
CREATE INDEX IF NOT EXISTS idx_tech_chat_messages_created_at
  ON public.tech_chat_messages (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tech_chat_pinned
  ON public.tech_chat_messages (is_pinned) WHERE is_pinned = true;
CREATE INDEX IF NOT EXISTS idx_tech_chat_reply
  ON public.tech_chat_messages (reply_to_id) WHERE reply_to_id IS NOT NULL;

-- 4. Update can_use_group_chat helper function to include 'tech' (TECH & ADMIN) and TECH in 'staff'
CREATE OR REPLACE FUNCTION public.can_use_group_chat(p_chat_type text)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid()
      AND ((p_chat_type = 'pm'    AND p.role IN ('PM', 'ADMIN'))
        OR (p_chat_type = 'dev'   AND p.role IN ('DEV', 'ADMIN'))
        OR (p_chat_type = 'tech'  AND p.role IN ('TECH', 'ADMIN'))
        OR (p_chat_type = 'staff' AND p.role IN ('PM', 'DEV', 'TECH', 'ADMIN')))
  )
$function$;
REVOKE ALL ON FUNCTION public.can_use_group_chat(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_use_group_chat(text) TO authenticated, service_role;

-- 5. Permissions & RLS on tech_chat_messages
ALTER TABLE public.tech_chat_messages ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.tech_chat_messages FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.tech_chat_messages TO authenticated;
GRANT ALL ON public.tech_chat_messages TO service_role;

DROP POLICY IF EXISTS "TECH and Admin can view tech_chat_messages" ON public.tech_chat_messages;
CREATE POLICY "TECH and Admin can view tech_chat_messages" ON public.tech_chat_messages
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('TECH', 'ADMIN')));

DROP POLICY IF EXISTS "TECH and Admin can insert tech_chat_messages" ON public.tech_chat_messages;
CREATE POLICY "TECH and Admin can insert tech_chat_messages" ON public.tech_chat_messages
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('TECH', 'ADMIN')
        AND (
          p.role = 'ADMIN'
          OR EXISTS (SELECT 1 FROM public.group_chat_settings s WHERE s.id = 1 AND s.tech_chat_enabled)
        )
    )
  );

DROP POLICY IF EXISTS "Staff can update tech_chat_messages" ON public.tech_chat_messages;
CREATE POLICY "Staff can update tech_chat_messages" ON public.tech_chat_messages
  FOR UPDATE TO authenticated
  USING (public.can_use_group_chat('tech'))
  WITH CHECK (public.can_use_group_chat('tech'));

-- 6. Ensure update guard function exists and attach trigger (prevents modifying author/created_at and restricts edits/deletes)
CREATE OR REPLACE FUNCTION public.guard_group_chat_message_update()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path = ''
AS $function$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;
  IF NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'The author and time of a chat message cannot be changed.' USING ERRCODE = '42501';
  END IF;
  IF (NEW.message IS DISTINCT FROM OLD.message OR NEW.attachments IS DISTINCT FROM OLD.attachments
      OR NEW.reply_to_id IS DISTINCT FROM OLD.reply_to_id
      OR NEW.is_edited IS DISTINCT FROM OLD.is_edited OR NEW.edited_at IS DISTINCT FROM OLD.edited_at
      OR NEW.is_deleted IS DISTINCT FROM OLD.is_deleted OR NEW.deleted_at IS DISTINCT FROM OLD.deleted_at
      OR NEW.deleted_by IS DISTINCT FROM OLD.deleted_by)
     AND OLD.user_id <> auth.uid()
     AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'ADMIN') THEN
    RAISE EXCEPTION 'Only the author or an admin can edit or delete this message.' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$function$;
REVOKE ALL ON FUNCTION public.guard_group_chat_message_update() FROM PUBLIC, anon;

DROP TRIGGER IF EXISTS guard_tech_chat_message_update ON public.tech_chat_messages;
CREATE TRIGGER guard_tech_chat_message_update
  BEFORE UPDATE ON public.tech_chat_messages
  FOR EACH ROW EXECUTE FUNCTION public.guard_group_chat_message_update();

-- 7. Update group_chat_reads SELECT policy so Tech Chat members can see read receipts
DROP POLICY IF EXISTS "Group members can view group_chat_reads" ON public.group_chat_reads;
CREATE POLICY "Group members can view group_chat_reads" ON public.group_chat_reads
  FOR SELECT TO authenticated
  USING (public.can_use_group_chat(chat_type));

-- 8. Enable Supabase Realtime for tech_chat_messages
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'tech_chat_messages'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.tech_chat_messages;
    END IF;
  END IF;
END $$;
