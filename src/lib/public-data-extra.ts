import "server-only";
import { createPublicClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/types";
import type { PublicEvent, PublicPost } from "@/lib/public-data";

/**
 * Extra read-only fetchers for the public website (programme pages, forms,
 * sitemap). Same contract as lib/public-data.ts: never throw, fall back to an
 * empty value when the database can't be reached.
 */

async function safe<T>(fn: () => PromiseLike<{ data: T | null; error: unknown }>, fallback: T): Promise<T> {
  try {
    const { data, error } = await fn();
    if (error || data === null) return fallback;
    return data;
  } catch {
    return fallback;
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: string) => UUID_RE.test(v);

/* ------------------------------------------------------------------ posts */

export type PostKind = PublicPost["kind"];
export type PostSummary = Pick<
  PublicPost,
  "id" | "kind" | "title" | "slug" | "excerpt" | "cover_url" | "author_name" | "category" | "read_minutes" | "publish_at" | "created_at" | "updated_at" | "attachment_url"
>;

const POST_SUMMARY_COLS =
  "id, kind, title, slug, excerpt, cover_url, author_name, category, read_minutes, publish_at, created_at, updated_at, attachment_url";

/** Visible = published (no date or date passed) or scheduled with a date that has passed. Mirrors the RLS rule. */
function visibleFilter(now: string) {
  const t = `"${now}"`;
  return `and(status.eq.published,publish_at.is.null),and(status.eq.published,publish_at.lte.${t}),and(status.eq.scheduled,publish_at.lte.${t})`;
}

export async function getPostSummaries(kinds: PostKind[], limit = 60): Promise<PostSummary[]> {
  const now = new Date().toISOString();
  return safe(
    () =>
      createPublicClient()
        .from("posts")
        .select(POST_SUMMARY_COLS)
        .in("kind", kinds)
        .or(visibleFilter(now))
        .order("publish_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false })
        .limit(limit),
    [] as PostSummary[],
  );
}

export async function getVisiblePost(slug: string): Promise<PublicPost | null> {
  const now = new Date().toISOString();
  const rows = await safe(
    () => createPublicClient().from("posts").select("*").eq("slug", slug).or(visibleFilter(now)).limit(1),
    [] as PublicPost[],
  );
  return rows[0] ?? null;
}

/** Date a post is shown with: its publish date, else when it was written. */
export const postDate = (p: Pick<PublicPost, "publish_at" | "created_at">) => p.publish_at ?? p.created_at;

/** Reading time from the body (≈220 wpm), never below the CMS value's floor of 1. */
export function readingMinutes(body: string, fallback = 3) {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  if (words === 0) return Math.max(1, fallback);
  return Math.max(1, Math.round(words / 220));
}

/* ------------------------------------------------------------------ events */

export async function getPublicEvent(id: string): Promise<PublicEvent | null> {
  if (!isUuid(id)) return null;
  const rows = (await safe(
    () => createPublicClient().from("events").select("*, batch:batches(name)").eq("id", id).eq("is_public", true).limit(1),
    [] as PublicEvent[],
  )) as PublicEvent[];
  return rows[0] ?? null;
}

/* ------------------------------------------------------------------ alumni */

export type AlumniUpdate = Pick<Tables<"alumni_updates">, "id" | "alumni_id" | "kind" | "title" | "body" | "happened_on" | "created_at"> & {
  alumnus: { full_name: string; is_public: boolean } | null;
};

/** Updates from alumni who have a public profile (RLS also restricts anon to those). */
export async function getPublicAlumniUpdates(limit = 12): Promise<AlumniUpdate[]> {
  const rows = (await safe(
    () =>
      createPublicClient()
        .from("alumni_updates")
        .select("id, alumni_id, kind, title, body, happened_on, created_at, alumnus:alumni!inner(full_name, is_public)")
        .eq("alumnus.is_public", true)
        .order("happened_on", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false })
        .limit(limit),
    [] as AlumniUpdate[],
  )) as AlumniUpdate[];
  return rows;
}

/* ------------------------------------------------------------------ sitemap */

export async function getSitemapEntries() {
  const now = new Date().toISOString();
  const client = createPublicClient();
  const [projects, posts, events] = await Promise.all([
    safe(
      () => client.from("projects").select("slug, updated_at").eq("is_published", true),
      [] as { slug: string; updated_at: string }[],
    ),
    safe(
      () => client.from("posts").select("slug, kind, updated_at").or(visibleFilter(now)),
      [] as { slug: string; kind: PostKind; updated_at: string }[],
    ),
    safe(
      () => client.from("events").select("id, created_at, starts_at").eq("is_public", true),
      [] as { id: string; created_at: string; starts_at: string }[],
    ),
  ]);
  return { projects, posts, events };
}
