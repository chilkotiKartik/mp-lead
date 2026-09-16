"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { fail, ok, parseForm, type ActionState } from "@/lib/actions";
import { createPublicClient } from "@/lib/supabase/server";

const schema = z.object({
  ref: z
    .string({ error: "Enter your reference code" })
    .trim()
    .transform((v) => v.toUpperCase().replace(/[^A-Z0-9]/g, ""))
    .pipe(z.string().regex(/^[A-Z0-9]{6,12}$/, "Reference codes are 8 letters and numbers")),
  email: z.email({ error: "Enter the email you applied with" }).max(200),
});

const WINDOW_MS = 10 * 60_000;
const MAX_LOOKUPS = 12;
const COOKIE = "mplead_track";

export type TrackedApplication = {
  ref_code: string;
  full_name: string;
  status: string;
  batch_name: string | null;
  submitted_at: string;
  interview_at: string | null;
  timeline: { status: string; at: string }[];
};

/**
 * Public status lookup (reference code + email must both match).
 * Guard: validation plus a per-browser limit on lookups to slow guessing.
 */
export async function trackApplication(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = parseForm(schema, formData);
  if (!parsed.success) return parsed.state;

  const jar = await cookies();
  const now = Date.now();
  const recent = (jar.get(COOKIE)?.value ?? "")
    .split(".")
    .map(Number)
    .filter((t) => Number.isFinite(t) && now - t < WINDOW_MS);
  if (recent.length >= MAX_LOOKUPS) {
    return fail("Too many lookups from this browser. Please wait a few minutes and try again.");
  }
  jar.set(COOKIE, [...recent, now].join("."), { httpOnly: true, sameSite: "lax", maxAge: WINDOW_MS / 1000, path: "/apply" });

  const { ref, email } = parsed.data;
  const { data, error } = await createPublicClient().rpc("track_application", { p_ref: ref, p_email: email });
  if (error) return fail("We couldn't look that up right now. Please try again shortly.");
  const row = data?.[0];
  if (!row) {
    return fail("No application matches that reference code and email. Check both and try again.", {
      ref: "Check the code",
      email: "Check the email",
    });
  }

  const timeline = Array.isArray(row.timeline)
    ? row.timeline.flatMap((t) =>
        t && typeof t === "object" && !Array.isArray(t) && typeof t.status === "string" && typeof t.at === "string" ? [{ status: t.status, at: t.at }] : [],
      )
    : [];

  const result: TrackedApplication = {
    ref_code: row.ref_code,
    full_name: row.full_name,
    status: row.status,
    batch_name: row.batch_name,
    submitted_at: row.submitted_at,
    interview_at: row.interview_at,
    timeline,
  };
  return ok(undefined, { application: result });
}
