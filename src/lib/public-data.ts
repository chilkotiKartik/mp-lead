import "server-only";
import { createPublicClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/types";

/**
 * Read-only data for the public website. Every fetcher is resilient: if the
 * database can't be reached (e.g. during an offline build) it returns the
 * built-in fallback so pages still render. Pages using these should export
 * `revalidate` (e.g. 300) so CMS edits appear within minutes.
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

export type HeroSettings = {
  eyebrow: string;
  title: string;
  subtitle: string;
  primary_cta: string;
  secondary_cta: string;
};
export type ImpactSettings = {
  applicants: number;
  fellows: number;
  women_percent: number;
  states: number;
  duration_months: number;
  note?: string;
};
export type ContactSettings = { email: string; phone: string; address: string; hours: string };
export type AboutSettings = { title: string; body: string };
export type SocialSettings = { x?: string; linkedin?: string; instagram?: string; youtube?: string };

export const DEFAULT_SETTINGS = {
  hero: {
    eyebrow: "Batch 05 — Applications open",
    title: "Step inside the rooms where India is governed.",
    subtitle: "A two-month immersion into Parliament, ministries and districts — for India's most driven young minds.",
    primary_cta: "Apply for Batch 05",
    secondary_cta: "Explore the fellowship",
  } as HeroSettings,
  impact: { applicants: 5000, fellows: 40, women_percent: 62, states: 18, duration_months: 2 } as ImpactSettings,
  contact: { email: "", phone: "", address: "MP LEAD Programme Office, New Delhi", hours: "Mon–Fri, 10:00–18:00 IST" } as ContactSettings,
  about: {
    title: "About MP LEAD",
    body: "MP LEAD — the Legislative Exposure & Administrative Development Fellowship — places a small, deliberately diverse cohort inside the institutions that run the republic, paired with rigorous training, mentorship and a real field project.",
  } as AboutSettings,
  social: {} as SocialSettings,
};
type SettingsMap = typeof DEFAULT_SETTINGS;

export async function getSettings(): Promise<SettingsMap> {
  const rows = await safe(() => createPublicClient().from("site_settings").select("key, value"), [] as { key: string; value: unknown }[]);
  const out = { ...DEFAULT_SETTINGS } as Record<string, unknown>;
  for (const r of rows) {
    if (r.key in out && r.value && typeof r.value === "object") {
      out[r.key] = { ...(out[r.key] as object), ...(r.value as object) };
    }
  }
  return out as SettingsMap;
}

export type OpenBatch = Pick<Tables<"batches">, "id" | "code" | "name" | "starts_on" | "ends_on" | "applications_open" | "status">;

export async function getOpenBatch(): Promise<OpenBatch | null> {
  const rows = await safe(
    () =>
      createPublicClient()
        .from("batches")
        .select("id, code, name, starts_on, ends_on, applications_open, status")
        .eq("applications_open", true)
        .order("starts_on", { ascending: false })
        .limit(1),
    [] as OpenBatch[],
  );
  return rows[0] ?? null;
}

export async function getBatches() {
  return safe(
    () => createPublicClient().from("batches").select("id, code, name, starts_on, ends_on, status").order("starts_on"),
    [] as Pick<Tables<"batches">, "id" | "code" | "name" | "starts_on" | "ends_on" | "status">[],
  );
}

export type PublicStats = {
  applications: number;
  fellows: number;
  states: number;
  projects: number;
  published_projects: number;
  field_engagements: number;
  research_outputs: number;
  alumni: number;
  batches: number;
};

export async function getLiveStats(): Promise<PublicStats | null> {
  try {
    const { data, error } = await createPublicClient().rpc("public_stats");
    if (error || !data) return null;
    return data as unknown as PublicStats;
  } catch {
    return null;
  }
}

export type JourneyStage = Tables<"journey_stages">;
export const FALLBACK_STAGES: Omit<JourneyStage, "id">[] = [
  { stage_no: 1, key: "orientation", title: "Orientation", week_label: "Week 1", description: "Fellows arrive, meet their batch, and are introduced to the fellowship's structure, expectations and the institutions they'll engage with." },
  { stage_no: 2, key: "training", title: "Training", week_label: "Weeks 2–3", description: "Structured sessions on public policy fundamentals, governance frameworks, and research methods for field engagement." },
  { stage_no: 3, key: "workshops", title: "Workshops", week_label: "Weeks 3–4", description: "Hands-on workshops with practitioners across policy, communication and administration sharpen the fellows' working skillset." },
  { stage_no: 4, key: "institutions", title: "Institutional Exposure", week_label: "Weeks 4–5", description: "Direct exposure to constitutional offices and ministries — observing protocol, process and the machinery of the state." },
  { stage_no: 5, key: "field", title: "Field Engagement", week_label: "Weeks 5–6", description: "Fellows travel to their project districts for ground-level fieldwork — interviews, site visits and data collection." },
  { stage_no: 6, key: "mentorship", title: "Mentorship", week_label: "Ongoing", description: "Each fellow is paired with a mentor for regular guidance on their research question, fieldwork and final project direction." },
  { stage_no: 7, key: "research", title: "Research", week_label: "Weeks 6–7", description: "Fieldwork is synthesised into structured findings, insights and draft policy recommendations under mentor review." },
  { stage_no: 8, key: "project", title: "Final Project", week_label: "Week 8", description: "Fellows deliver a final report and presentation — a concrete, actionable contribution to their focus area." },
  { stage_no: 9, key: "graduation", title: "Graduation", week_label: "Week 8", description: "Fellows graduate into the MP LEAD alumni network — carrying the fellowship's perspective into their careers." },
];

export async function getJourneyStages() {
  return safe(
    () => createPublicClient().from("journey_stages").select("stage_no, key, title, week_label, description").order("stage_no"),
    FALLBACK_STAGES,
  );
}

export type PublicProject = Pick<
  Tables<"projects">,
  "id" | "slug" | "title" | "category" | "state" | "district" | "summary" | "objectives" | "methodology" | "outcomes" | "cover_url" | "metrics" | "published_at" | "status"
> & { batch: { name: string } | null };

const PROJECT_COLS =
  "id, slug, title, category, state, district, summary, objectives, methodology, outcomes, cover_url, metrics, published_at, status, batch:batches(name)";

export async function getPublishedProjects(limit = 50): Promise<PublicProject[]> {
  return safe(
    () => createPublicClient().from("projects").select(PROJECT_COLS).eq("is_published", true).order("published_at", { ascending: false }).limit(limit),
    [] as PublicProject[],
  ) as Promise<PublicProject[]>;
}

export async function getProjectBySlug(slug: string): Promise<PublicProject | null> {
  const rows = (await safe(
    () => createPublicClient().from("projects").select(PROJECT_COLS).eq("slug", slug).eq("is_published", true).limit(1),
    [] as PublicProject[],
  )) as PublicProject[];
  return rows[0] ?? null;
}

export type PublicPost = Tables<"posts">;

export async function getPosts(kind?: PublicPost["kind"] | PublicPost["kind"][], limit = 50): Promise<PublicPost[]> {
  return safe(() => {
    let q = createPublicClient()
      .from("posts")
      .select("*")
      .in("status", ["published", "scheduled"])
      .lte("publish_at", new Date().toISOString())
      .order("publish_at", { ascending: false })
      .limit(limit);
    if (kind) q = q.in("kind", Array.isArray(kind) ? kind : [kind]);
    return q;
  }, [] as PublicPost[]);
}

export async function getPostBySlug(slug: string): Promise<PublicPost | null> {
  const rows = await safe(
    () =>
      createPublicClient()
        .from("posts")
        .select("*")
        .eq("slug", slug)
        .in("status", ["published", "scheduled"])
        .lte("publish_at", new Date().toISOString())
        .limit(1),
    [] as PublicPost[],
  );
  return rows[0] ?? null;
}

export type PublicEvent = Tables<"events"> & { batch: { name: string } | null };

export async function getPublicEvents(): Promise<PublicEvent[]> {
  return safe(
    () => createPublicClient().from("events").select("*, batch:batches(name)").eq("is_public", true).order("starts_at"),
    [] as PublicEvent[],
  ) as Promise<PublicEvent[]>;
}

export async function getFaqs() {
  return safe(
    () => createPublicClient().from("faqs").select("*").eq("is_published", true).order("sort"),
    [] as Tables<"faqs">[],
  );
}

export async function getGallery(limit = 60) {
  return safe(
    () => createPublicClient().from("gallery_items").select("*").eq("is_published", true).order("sort").limit(limit),
    [] as Tables<"gallery_items">[],
  );
}

export async function getMediaCoverage() {
  return safe(
    () => createPublicClient().from("media_coverage").select("*").eq("is_published", true).order("published_on", { ascending: false }),
    [] as Tables<"media_coverage">[],
  );
}

export type PublicAlumnus = Tables<"alumni"> & { batch: { name: string } | null };

export async function getPublicAlumni(): Promise<PublicAlumnus[]> {
  return safe(
    () => createPublicClient().from("alumni").select("*, batch:batches(name)").eq("is_public", true).order("full_name"),
    [] as PublicAlumnus[],
  ) as Promise<PublicAlumnus[]>;
}

export async function getWebsiteAnnouncements(limit = 5) {
  return safe(
    () =>
      createPublicClient()
        .from("announcements")
        .select("id, title, body, category, published_at")
        .eq("show_on_website", true)
        .order("published_at", { ascending: false })
        .limit(limit),
    [] as Pick<Tables<"announcements">, "id" | "title" | "body" | "category" | "published_at">[],
  );
}
