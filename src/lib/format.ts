/** Formatting helpers. All dates render in India Standard Time. */

const TZ = "Asia/Kolkata";

export function fmtDate(value?: string | Date | null, opts: Intl.DateTimeFormatOptions = {}) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: TZ, ...opts }).format(d);
}

export function fmtDateTime(value?: string | Date | null) {
  if (!value) return "—";
  return fmtDate(value, { hour: "numeric", minute: "2-digit", hour12: true });
}

export function fmtTime(value?: string | Date | null) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: TZ }).format(d);
}

export function fmtDay(value?: string | Date | null) {
  return fmtDate(value, { weekday: "short", day: "numeric", month: "short" });
}

/** "in 3 days", "2 hours ago" */
export function fmtRelative(value?: string | Date | null, now = new Date()) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  const diff = d.getTime() - now.getTime();
  const abs = Math.abs(diff);
  const rtf = new Intl.RelativeTimeFormat("en-IN", { numeric: "auto" });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536e6],
    ["month", 2592e6],
    ["week", 6048e5],
    ["day", 864e5],
    ["hour", 36e5],
    ["minute", 6e4],
  ];
  for (const [unit, ms] of units) {
    if (abs >= ms) return rtf.format(Math.round(diff / ms), unit);
  }
  return "just now";
}

/** Value for <input type="datetime-local"> in IST. */
export function toLocalInput(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  const ist = new Date(d.getTime() + 5.5 * 36e5);
  return ist.toISOString().slice(0, 16);
}

/** Parse a datetime-local value entered in IST into an ISO string. */
export function fromLocalInput(value?: string | null) {
  if (!value) return null;
  return new Date(`${value}:00+05:30`).toISOString();
}

export function initials(name?: string | null) {
  if (!name) return "?";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function pct(n: number, d: number) {
  return d === 0 ? 0 : Math.round((n / d) * 100);
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .slice(0, 80);
}

export const humanize = (s?: string | null) =>
  s ? s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase()) : "—";

export type Tone = "neutral" | "ok" | "warn" | "bad" | "info" | "gold" | "lok" | "rajya";

/** Human labels and colour tone for every status enum in the database. */
export const STATUS: Record<string, Record<string, { label: string; tone: Tone }>> = {
  application: {
    submitted: { label: "Submitted", tone: "info" },
    screening: { label: "Screening", tone: "neutral" },
    shortlisted: { label: "Shortlisted", tone: "gold" },
    on_hold: { label: "On hold", tone: "warn" },
    interview: { label: "Interview", tone: "lok" },
    selected: { label: "Selected", tone: "ok" },
    rejected: { label: "Not selected", tone: "bad" },
    withdrawn: { label: "Withdrawn", tone: "neutral" },
  },
  submission: {
    submitted: { label: "Awaiting review", tone: "info" },
    approved: { label: "Approved", tone: "ok" },
    changes_requested: { label: "Changes requested", tone: "warn" },
    rejected: { label: "Rejected", tone: "bad" },
  },
  project: {
    proposed: { label: "Proposed", tone: "neutral" },
    approved: { label: "Topic approved", tone: "info" },
    in_progress: { label: "In progress", tone: "gold" },
    submitted: { label: "Submitted", tone: "lok" },
    completed: { label: "Completed", tone: "ok" },
    rejected: { label: "Rejected", tone: "bad" },
  },
  attendance: {
    present: { label: "Present", tone: "ok" },
    late: { label: "Late", tone: "warn" },
    absent: { label: "Absent", tone: "bad" },
    excused: { label: "Excused", tone: "neutral" },
  },
  fellow: {
    active: { label: "Active", tone: "ok" },
    on_leave: { label: "On leave", tone: "warn" },
    completed: { label: "Graduated", tone: "lok" },
    withdrawn: { label: "Withdrawn", tone: "bad" },
  },
  batch: {
    planned: { label: "Planned", tone: "info" },
    active: { label: "Active", tone: "ok" },
    completed: { label: "Completed", tone: "neutral" },
  },
  credential: {
    pending: { label: "Pending", tone: "neutral" },
    eligible: { label: "Eligible", tone: "info" },
    approved: { label: "Approved", tone: "gold" },
    issued: { label: "Issued", tone: "ok" },
    revoked: { label: "Revoked", tone: "bad" },
  },
  session: {
    requested: { label: "Requested", tone: "info" },
    confirmed: { label: "Confirmed", tone: "ok" },
    completed: { label: "Completed", tone: "neutral" },
    cancelled: { label: "Cancelled", tone: "bad" },
  },
  publish: {
    draft: { label: "Draft", tone: "neutral" },
    scheduled: { label: "Scheduled", tone: "info" },
    published: { label: "Published", tone: "ok" },
    archived: { label: "Archived", tone: "warn" },
  },
};

export const EVENT_KIND: Record<string, { label: string; tone: Tone }> = {
  orientation: { label: "Orientation", tone: "gold" },
  workshop: { label: "Workshop", tone: "info" },
  training: { label: "Training", tone: "info" },
  parliament_visit: { label: "Parliament visit", tone: "lok" },
  field_visit: { label: "Field visit", tone: "ok" },
  guest_lecture: { label: "Guest lecture", tone: "gold" },
  mentor_meeting: { label: "Mentor meeting", tone: "neutral" },
  fellowship_event: { label: "Fellowship event", tone: "rajya" },
  deadline: { label: "Deadline", tone: "bad" },
  graduation: { label: "Graduation", tone: "gold" },
};

export const RESOURCE_CATEGORY: Record<string, string> = {
  policy: "Policy documents",
  research_paper: "Research papers",
  gov_report: "Government reports",
  parliamentary: "Parliamentary resources",
  reading: "Reading material",
  template: "Templates",
};

export const MODULE_KIND: Record<string, string> = {
  module: "Module",
  workshop: "Workshop",
  reading: "Reading",
  video: "Video",
  assignment: "Assignment",
  quiz: "Quiz",
  expert_session: "Expert session",
};

export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
  "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi",
  "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
] as const;

/** Current time in ms (kept in a helper so server components can read the clock explicitly). */
export function nowMs() {
  return Date.now();
}
