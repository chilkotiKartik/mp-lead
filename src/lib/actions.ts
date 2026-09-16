import "server-only";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

/** Result shape every server action returns; forms read it with useActionState. */
export type ActionState = {
  ok: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
  data?: Record<string, unknown>;
  /** Changes on every submission so client effects (toasts) re-fire. */
  at?: number;
};

export const initialActionState: ActionState = { ok: false };

export const ok = (message?: string, data?: Record<string, unknown>): ActionState => ({
  ok: true,
  message,
  data,
  at: Date.now(),
});

export const fail = (error: string, fieldErrors?: Record<string, string>): ActionState => ({
  ok: false,
  error,
  fieldErrors,
  at: Date.now(),
});

/** Turn a Postgres / Supabase error into a readable sentence. */
export function dbError(e: { message?: string; code?: string } | null | undefined, fallback = "Something went wrong. Try again.") {
  if (!e) return fallback;
  if (e.code === "23505") return "That already exists.";
  if (e.code === "42501" || /row-level security/i.test(e.message ?? "")) return "You don't have permission to do that.";
  if (e.code === "23514") return "Some values are not valid. Check the form and try again.";
  return e.message || fallback;
}

/** Validate FormData against a zod schema. Empty strings become undefined. */
export function parseForm<T extends z.ZodTypeAny>(schema: T, formData: FormData):
  | { success: true; data: z.infer<T> }
  | { success: false; state: ActionState } {
  const raw: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("$ACTION")) continue;
    const v = typeof value === "string" ? value.trim() : value;
    if (key.endsWith("[]")) {
      const k = key.slice(0, -2);
      raw[k] = [...((raw[k] as unknown[]) ?? []), v].filter((x) => x !== "");
    } else {
      raw[key] = v === "" ? undefined : v;
    }
  }
  const result = schema.safeParse(raw);
  if (result.success) return { success: true, data: result.data };
  const fieldErrors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const k = issue.path.join(".");
    if (!fieldErrors[k]) fieldErrors[k] = issue.message;
  }
  return { success: false, state: fail("Check the highlighted fields.", fieldErrors) };
}

/** Record an admin action in the audit log (best effort). */
export async function audit(action: string, entity: string, entityId?: string | null, meta: Record<string, unknown> = {}) {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const actor = data?.claims?.sub;
    if (!actor) return;
    await supabase.from("audit_log").insert({
      actor_id: actor,
      action,
      entity,
      entity_id: entityId ?? null,
      meta: meta as never,
    });
  } catch {
    // auditing must never break the action itself
  }
}

/** Common zod helpers */
export const zCheckbox = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());
export const zOptText = z.string().max(5000).optional();
export const zUuid = z.string().uuid("Choose a valid option");
export const zInt = (min = 0, max = 1_000_000) => z.coerce.number().int().min(min).max(max);
