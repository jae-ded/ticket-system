-- 2. Grant TECH role access to Staff Chat, group_chat_reads, and Tech Support tickets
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
        OR (p_chat_type = 'staff' AND p.role IN ('PM', 'DEV', 'TECH', 'ADMIN')))
  )
$function$;

DROP POLICY IF EXISTS "Staff can view staff_chat_messages" ON public.staff_chat_messages;
CREATE POLICY "Staff can view staff_chat_messages" ON public.staff_chat_messages
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('PM', 'DEV', 'TECH', 'ADMIN')));

DROP POLICY IF EXISTS "Staff can insert staff_chat_messages" ON public.staff_chat_messages;
CREATE POLICY "Staff can insert staff_chat_messages" ON public.staff_chat_messages
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('PM', 'DEV', 'TECH', 'ADMIN')
                AND (p.role = 'ADMIN'
                     OR EXISTS (SELECT 1 FROM public.group_chat_settings s WHERE s.id = 1 AND s.staff_chat_enabled)))
  );

DROP POLICY IF EXISTS "Group members can view group_chat_reads" ON public.group_chat_reads;
CREATE POLICY "Group members can view group_chat_reads" ON public.group_chat_reads
  FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND ((chat_type = 'pm'    AND p.role IN ('PM', 'ADMIN'))
          OR (chat_type = 'dev'   AND p.role IN ('DEV', 'ADMIN'))
          OR (chat_type = 'staff' AND p.role IN ('PM', 'DEV', 'TECH', 'ADMIN')))
    )
  );

-- Allow TECH role to view and update Tech Support tickets (shared queue for all TECH users)
DROP POLICY IF EXISTS "Tech can view tech support tickets" ON public.tickets;
CREATE POLICY "Tech can view tech support tickets" ON public.tickets
  FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'TECH')
    AND EXISTS (
      SELECT 1 FROM public.system_types st
      WHERE st.id = tickets.system_type_id
        AND lower(trim(st.name)) = 'tech support'
    )
  );

DROP POLICY IF EXISTS "Tech can update tech support tickets" ON public.tickets;
CREATE POLICY "Tech can update tech support tickets" ON public.tickets
  FOR UPDATE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'TECH')
    AND EXISTS (
      SELECT 1 FROM public.system_types st
      WHERE st.id = tickets.system_type_id
        AND lower(trim(st.name)) = 'tech support'
    )
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'TECH')
  );
