-- Tech Support system scopes (same 1-to-many design as pm_system_scopes)
-- Allows Admins to assign one or more system_types to each TECH user.

CREATE TABLE IF NOT EXISTS public.tech_system_scopes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tech_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  system_type_id uuid NOT NULL REFERENCES public.system_types(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE (tech_id, system_type_id)
);

CREATE INDEX IF NOT EXISTS idx_tech_system_scopes_tech_id
  ON public.tech_system_scopes (tech_id);

CREATE INDEX IF NOT EXISTS idx_tech_system_scopes_system_type_id
  ON public.tech_system_scopes (system_type_id);

ALTER TABLE public.tech_system_scopes ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'tech_system_scopes'
      AND policyname = 'Allow authenticated read tech_system_scopes'
  ) THEN
    CREATE POLICY "Allow authenticated read tech_system_scopes"
      ON public.tech_system_scopes
      FOR SELECT TO authenticated
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'tech_system_scopes'
      AND policyname = 'Allow admin write tech_system_scopes'
  ) THEN
    CREATE POLICY "Allow admin write tech_system_scopes"
      ON public.tech_system_scopes
      FOR ALL TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.profiles
          WHERE id = (SELECT auth.uid()) AND role = 'ADMIN'
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.profiles
          WHERE id = (SELECT auth.uid()) AND role = 'ADMIN'
        )
      );
  END IF;
END $$;

REVOKE ALL ON public.tech_system_scopes FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tech_system_scopes TO authenticated, service_role;

-- Replace exact-name "Tech Support" ticket policies with scope-based policies
DROP POLICY IF EXISTS "Tech can view tech support tickets" ON public.tickets;
CREATE POLICY "Tech can view tech support tickets"
  ON public.tickets
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid())
        AND p.role = 'TECH'
        AND (
          NOT EXISTS (
            SELECT 1 FROM public.tech_system_scopes ts
            WHERE ts.tech_id = p.id
          )
          OR EXISTS (
            SELECT 1 FROM public.tech_system_scopes ts
            WHERE ts.tech_id = p.id
              AND ts.system_type_id = tickets.system_type_id
          )
        )
    )
  );

DROP POLICY IF EXISTS "Tech can update tech support tickets" ON public.tickets;
CREATE POLICY "Tech can update tech support tickets"
  ON public.tickets
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid())
        AND p.role = 'TECH'
        AND (
          NOT EXISTS (
            SELECT 1 FROM public.tech_system_scopes ts
            WHERE ts.tech_id = p.id
          )
          OR EXISTS (
            SELECT 1 FROM public.tech_system_scopes ts
            WHERE ts.tech_id = p.id
              AND ts.system_type_id = tickets.system_type_id
          )
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid())
        AND p.role = 'TECH'
    )
  );
