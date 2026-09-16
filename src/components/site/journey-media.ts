import { journeyStages as legacyStages } from "@/lib/data";

export type StageMedia = { image: string; alt: string; caption: string };

/** Stage keys in programme order — matches the seeded `journey_stages.key`. */
const KEYS = ["orientation", "training", "workshops", "institutions", "field", "mentorship", "research", "project", "graduation"];

/**
 * Programme photograph for a journey stage. Matches by key, then by title,
 * then by position, so CMS edits to titles never leave a stage without a
 * picture.
 */
export function stageMedia(stage: { key?: string | null; title: string; stage_no: number }): StageMedia {
  const byKey = stage.key ? KEYS.indexOf(stage.key) : -1;
  const byTitle = legacyStages.findIndex((s) => s.title.toLowerCase() === stage.title.toLowerCase());
  const idx = byKey >= 0 ? byKey : byTitle >= 0 ? byTitle : (stage.stage_no - 1) % legacyStages.length;
  const s = legacyStages[Math.max(0, idx)];
  return { image: s.image, alt: s.alt, caption: s.caption };
}
