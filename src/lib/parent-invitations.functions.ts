import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const inviteParentInput = z.object({ studentId: z.string().uuid() });
const relationshipOptions = ["mother", "father", "guardian", "other"] as const;

export const inviteParentForStudent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => inviteParentInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const [{ data: role, error: roleError }, { data: profile, error: profileError }] =
      await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", userId).maybeSingle(),
        supabase.from("profiles").select("school_id, full_name, phone").eq("id", userId).maybeSingle(),
      ]);

    if (roleError || profileError || !profile) {
      throw new Error("We couldn't verify your school account. Please try again.");
    }
    if (role?.role !== "admin") {
      throw new Error("Only a school administrator can invite a parent.");
    }

    const { data: student, error: studentError } = await supabase
      .from("students")
      .select("id, school_id, guardian_name, guardian_phone, guardian_relationship")
      .eq("id", data.studentId)
      .eq("school_id", profile.school_id)
      .maybeSingle();

    if (studentError || !student) {
      throw new Error("That pupil isn't in your school's register.");
    }

    const { data: contact, error: contactError } = await supabase
      .from("student_guardian_emails")
      .select("email")
      .eq("student_id", student.id)
      .eq("school_id", profile.school_id)
      .maybeSingle();

    if (contactError || !contact) {
      throw new Error("Add and save a parent email before sending an invitation.");
    }

    const validatedEmail = z.string().trim().email().safeParse(contact.email);
    if (!validatedEmail.success) {
      throw new Error("The saved parent email doesn't look valid. Please correct it first.");
    }

    const name = student.guardian_name?.trim().slice(0, 120) || "Parent";
    const phone = student.guardian_phone?.trim().slice(0, 40) || null;
    const relationship = relationshipOptions.includes(
      student.guardian_relationship as (typeof relationshipOptions)[number],
    )
      ? (student.guardian_relationship as (typeof relationshipOptions)[number])
      : "guardian";

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: invitation, error: invitationError } =
      await supabaseAdmin.auth.admin.inviteUserByEmail(validatedEmail.data, {
        data: { full_name: name, phone },
      });

    const invitedUserId = invitation?.user?.id;
    if (invitationError || !invitedUserId) {
      throw new Error(
        "We couldn't send this invitation. Check the email address, or link the parent's existing school account instead.",
      );
    }

    try {
      const { error: newProfileError } = await supabaseAdmin.from("profiles").insert({
        id: invitedUserId,
        school_id: profile.school_id,
        full_name: name,
        phone,
        role: "parent",
        status: "active",
      });
      if (newProfileError) throw new Error("profile");

      const { error: newRoleError } = await supabaseAdmin
        .from("user_roles")
        .insert({ user_id: invitedUserId, role: "parent" });
      if (newRoleError) throw new Error("role");

      const { error: linkError } = await supabaseAdmin.from("student_guardians").insert({
        school_id: profile.school_id,
        student_id: student.id,
        guardian_id: invitedUserId,
        relationship,
        is_primary: true,
      });
      if (linkError) throw new Error("link");
    } catch {
      await supabaseAdmin.auth.admin.deleteUser(invitedUserId);
      throw new Error("We couldn't finish setting up this parent account. Please try again.");
    }

    return { email: validatedEmail.data };
  });