"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { fail, ok, parseForm, zCheckbox, type ActionState } from "@/lib/actions";
import { createPublicClient } from "@/lib/supabase/server";
import { applicationSchema } from "./schema";

const THROTTLE_COOKIE = "mplead_apply_at";
const THROTTLE_MS = 20_000;

const serverSchema = applicationSchema.extend({
  consent: zCheckbox.refine((v) => v, "Please confirm the declaration to submit"),
});

/**
 * Public endpoint: anyone may apply while a batch has applications open.
 * Guards: honeypot, per-browser throttle, full zod validation, and the
 * submit_application RPC (open batch + one application per email per batch).
 */
export async function submitApplication(_prev: ActionState, formData: FormData): Promise<ActionState> {
  // Bots fill every field, including the hidden one.
  if (String(formData.get("website") ?? "").trim() !== "") {
    return fail("We couldn't accept this submission. Please try again.");
  }

  const jar = await cookies();
  const last = Number(jar.get(THROTTLE_COOKIE)?.value ?? 0);
  if (last && Date.now() - last < THROTTLE_MS) {
    return fail("Please wait a few seconds before submitting again.");
  }

  formData.delete("website");
  const parsed = parseForm(serverSchema, formData);
  if (!parsed.success) return parsed.state;
  const { consent: _consent, ...fields } = parsed.data;
  void _consent;

  const payload = {
    ...fields,
    email: fields.email.toLowerCase(),
    phone: fields.phone.replace(/[\s-]/g, ""),
  };

  const { data, error } = await createPublicClient().rpc("submit_application", { p: payload });

  jar.set(THROTTLE_COOKIE, String(Date.now()), { httpOnly: true, sameSite: "lax", maxAge: 60 * 10, path: "/apply" });

  if (error) {
    const msg = error.message ?? "";
    if (/already exists/i.test(msg)) {
      return fail("An application with this email has already been submitted for this batch. Use Track application to see its status.", {
        email: "Already used for this batch",
      });
    }
    if (/closed/i.test(msg)) return fail("Applications have just closed for this batch.");
    if (error.code === "23514") return fail("Some answers aren't in the expected format. Check each step and try again.");
    return fail("We couldn't submit your application right now. Your answers are saved on this device — please try again shortly.");
  }
  if (!data) return fail("We couldn't confirm your submission. Please try again.");

  revalidatePath("/admin/applications");
  return ok("Application submitted", { ref: data });
}
