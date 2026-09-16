"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { homeFor } from "@/lib/roles";
import { fail, ok, parseForm, type ActionState } from "@/lib/actions";
import { SITE_URL } from "@/lib/site";

export async function signIn(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = parseForm(
    z.object({
      email: z.string().email("Enter a valid email"),
      password: z.string().min(1, "Enter your password"),
      next: z.string().optional(),
    }),
    formData,
  );
  if (!parsed.success) return parsed.state;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email.toLowerCase(),
    password: parsed.data.password,
  });
  if (error || !data.user) return fail("That email and password don't match an account.");
  const { data: profile } = await supabase.from("profiles").select("role, must_change_password").eq("id", data.user.id).single();
  if (profile?.must_change_password) redirect("/account/password?first=1");
  const next = parsed.data.next;
  redirect(next && next.startsWith("/") && !next.startsWith("//") ? next : homeFor(profile?.role));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login?signed_out=1");
}

export async function requestPasswordReset(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = parseForm(z.object({ email: z.string().email("Enter a valid email") }), formData);
  if (!parsed.success) return parsed.state;
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email.toLowerCase(), {
    redirectTo: `${SITE_URL}/auth/callback?next=/account/password`,
  });
  // Same message whether or not the account exists.
  return ok("If that email has an account, a reset link is on its way.");
}

export async function changePassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = parseForm(
    z
      .object({
        password: z.string().min(10, "Use at least 10 characters"),
        confirm: z.string(),
      })
      .refine((v) => v.password === v.confirm, { message: "Passwords don't match", path: ["confirm"] }),
    formData,
  );
  if (!parsed.success) return parsed.state;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims?.sub;
  if (!uid) return fail("Your session has expired. Sign in again.");
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return fail(error.message);
  await supabase.from("profiles").update({ must_change_password: false }).eq("id", uid);
  return ok("Password updated.");
}
