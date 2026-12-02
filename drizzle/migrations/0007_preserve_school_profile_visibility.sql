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
    WHERE target.id = _profile_id
      AND target.school_id = caller.school_id
      AND (
        EXISTS (
          SELECT 1 FROM public.user_roles caller_role
          WHERE caller_role.user_id = auth.uid()
            AND caller_role.role IN ('admin', 'attendant')
        )
        OR EXISTS (
          SELECT 1 FROM public.user_roles target_role
          WHERE target_role.user_id = target.id
            AND target_role.role IN ('admin', 'attendant')
        )
      )
  );
$$;