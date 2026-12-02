CREATE TABLE public.user_roles (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('admin', 'attendant', 'parent')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
INSERT INTO public.user_roles (user_id, role)
SELECT id, role FROM public.profiles
ON CONFLICT (user_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT ur.role FROM public.user_roles ur WHERE ur.user_id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_same_school_profile(_profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles target
    JOIN public.profiles caller ON caller.id = auth.uid()
    WHERE target.id = _profile_id
      AND target.school_id = caller.school_id
      AND EXISTS (
        SELECT 1 FROM public.user_roles caller_role
        WHERE caller_role.user_id = auth.uid()
          AND caller_role.role IN ('admin', 'attendant')
      )
  );
$$;
REVOKE ALL ON FUNCTION public.is_same_school_profile(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_same_school_profile(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.is_school_staff_profile(_profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles target
    JOIN public.profiles caller ON caller.id = auth.uid()
    JOIN public.user_roles target_role ON target_role.user_id = target.id
    JOIN public.user_roles caller_role ON caller_role.user_id = caller.id
    WHERE target.id = _profile_id
      AND target.school_id = caller.school_id
      AND target_role.role IN ('admin', 'attendant')
      AND caller_role.role IN ('admin', 'attendant')
  );
$$;
REVOKE ALL ON FUNCTION public.is_school_staff_profile(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_school_staff_profile(uuid) TO authenticated, service_role;

CREATE POLICY user_roles_read_self_or_school_staff ON public.user_roles
FOR SELECT TO authenticated
USING (user_id = (select auth.uid()) OR (select public.is_same_school_profile(user_id)));

DROP POLICY IF EXISTS "Users can view permitted profiles in their school" ON public.profiles;
DROP POLICY IF EXISTS "Users can view profiles in their own school" ON public.profiles;
CREATE POLICY profiles_read_self_or_school_staff ON public.profiles
FOR SELECT TO authenticated
USING (id = (select auth.uid()) OR (select public.is_school_staff_profile(id)));
COMMENT ON COLUMN public.profiles.role IS 'DEPRECATED: authoritative roles are stored in public.user_roles; retained for legacy compatibility.';

CREATE TABLE public.student_guardian_emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  student_id uuid NOT NULL UNIQUE REFERENCES public.students(id) ON DELETE CASCADE,
  email text NOT NULL CHECK (length(btrim(email)) BETWEEN 5 AND 254),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_guardian_emails TO authenticated;
GRANT ALL ON public.student_guardian_emails TO service_role;
ALTER TABLE public.student_guardian_emails ENABLE ROW LEVEL SECURITY;
CREATE INDEX student_guardian_emails_school_idx ON public.student_guardian_emails(school_id);
CREATE POLICY student_guardian_emails_admin_all ON public.student_guardian_emails
FOR ALL TO authenticated
USING (school_id = public.get_user_school_id() AND public.get_user_role() = 'admin')
WITH CHECK (school_id = public.get_user_school_id() AND public.get_user_role() = 'admin');

CREATE OR REPLACE FUNCTION public.student_guardian_emails_enforce_tenant()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE student_school uuid;
BEGIN
  SELECT school_id INTO student_school FROM public.students WHERE id = NEW.student_id;
  IF student_school IS NULL OR student_school <> NEW.school_id THEN
    RAISE EXCEPTION 'guardian contact and pupil must belong to the same school';
  END IF;
  NEW.email := lower(btrim(NEW.email));
  RETURN NEW;
END;
$$;
CREATE TRIGGER student_guardian_emails_tenant
BEFORE INSERT OR UPDATE ON public.student_guardian_emails
FOR EACH ROW EXECUTE FUNCTION public.student_guardian_emails_enforce_tenant();