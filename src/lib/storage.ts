import "server-only";
import { createClient } from "@/lib/supabase/server";

export type PrivateBucket = "documents" | "applications";

/** Signed, time-limited download link for a private file (null if missing). */
export async function signedUrl(bucket: PrivateBucket, path?: string | null, expiresIn = 60 * 30) {
  if (!path) return null;
  const supabase = await createClient();
  const { data } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn);
  return data?.signedUrl ?? null;
}

/** Signed links for many paths at once, keyed by path. */
export async function signedUrls(bucket: PrivateBucket, paths: (string | null | undefined)[], expiresIn = 60 * 30) {
  const list = [...new Set(paths.filter((p): p is string => !!p))];
  if (list.length === 0) return {} as Record<string, string>;
  const supabase = await createClient();
  const { data } = await supabase.storage.from(bucket).createSignedUrls(list, expiresIn);
  const out: Record<string, string> = {};
  for (const row of data ?? []) if (row.path && row.signedUrl) out[row.path] = row.signedUrl;
  return out;
}

/** Media URLs may be absolute (storage) or site-relative (/images/...). */
export function mediaSrc(url?: string | null, fallback = "/media/parliament-poster.jpg") {
  return url && url.length > 0 ? url : fallback;
}
