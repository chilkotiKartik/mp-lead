import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AppRole, Profile, Tables } from "@/lib/supabase/types";
import { homeFor } from "@/lib/roles";

export type Viewer = {
  id: string;
  email: string;
  profile: Profile;
  role: AppRole;
};

/** The signed-in user and their profile, or null. Cached per request. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const sub = claims?.claims?.sub;
  if (!sub) return null;
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", sub).maybeSingle();
  if (!profile) return null;
  return { id: sub, email: profile.email, profile, role: profile.role };
});

/** Require a signed-in user, optionally with one of the given roles. */
export async function requireViewer(roles?: AppRole[]): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (roles && !roles.includes(viewer.role)) redirect(homeFor(viewer.role));
  return viewer;
}

export type FellowContext = Viewer & {
  fellow: Tables<"fellows">;
  batch: Tables<"batches"> | null;
  mentor: Tables<"mentors"> | null;
};

/** For fellow/alumni pages: the viewer plus their fellow record, batch and mentor. */
export const requireFellow = cache(async (): Promise<FellowContext> => {
  const viewer = await requireViewer(["fellow", "alumni"]);
  const supabase = await createClient();
  const { data: fellow } = await supabase
    .from("fellows")
    .select("*, batch:batches(*), mentor:mentors(*)")
    .eq("profile_id", viewer.id)
    .maybeSingle();
  if (!fellow) redirect("/account?missing=fellow");
  const { batch, mentor, ...rest } = fellow;
  return { ...viewer, fellow: rest, batch: batch ?? null, mentor: mentor ?? null };
});
