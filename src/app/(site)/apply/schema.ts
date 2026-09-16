import { z } from "zod";
import { INDIAN_STATES } from "@/lib/format";

/**
 * Application form definition shared by the browser (per-step validation) and
 * the server action (full validation before calling submit_application).
 * Field names match the applications table / submit_application(p jsonb).
 */

export const EDUCATION_LEVELS = [
  "Final-year undergraduate",
  "Graduate",
  "Postgraduate",
  "Doctorate",
  "Professional degree",
] as const;

export const EXPERIENCE_VALUES = ["0-1 years", "1-3 years", "3+ years"] as const;
export const EXPERIENCE_LEVELS = [
  { value: "0-1 years", label: "0–1 years" },
  { value: "1-3 years", label: "1–3 years" },
  { value: "3+ years", label: "3+ years" },
] as const;

export const FOCUS_AREAS = [
  "Agriculture",
  "Disaster relief",
  "Education",
  "Environment",
  "Gender",
  "Governance",
  "Health",
  "Justice",
  "Livelihoods",
  "Media",
  "Nutrition",
  "Skilling",
  "Urban governance",
  "Water",
  "Other",
] as const;

export const GENDERS = ["Woman", "Man", "Non-binary", "Prefer not to say"] as const;

export const MOTIVATION_MIN = 100;
export const MOTIVATION_MAX = 4000;
export const POLICY_IDEA_MAX = 2000;
export const CV_MAX_MB = 5;

const optText = (max: number, label: string) => z.string().trim().max(max, `${label} must be ${max} characters or fewer`).optional();

const PHONE_RE = /^(?:\+?91[\s-]?)?0?[6-9]\d{4}[\s-]?\d{5}$/;

function ageOn(dob: Date, today = new Date()) {
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age;
}

export const personalSchema = z.object({
  full_name: z.string({ error: "Enter your full name" }).trim().min(2, "Enter your full name").max(120, "Name must be 120 characters or fewer"),
  email: z.email({ error: "Enter a valid email address" }).max(200, "Email is too long"),
  phone: z
    .string({ error: "Enter your mobile number" })
    .trim()
    .regex(PHONE_RE, "Enter a 10-digit Indian mobile number"),
  date_of_birth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date")
    .refine((v) => {
      const d = new Date(`${v}T00:00:00`);
      if (Number.isNaN(d.getTime())) return false;
      const age = ageOn(d);
      return age >= 16 && age <= 80;
    }, "Enter a valid date of birth")
    .optional(),
  gender: z.enum(GENDERS, { error: "Choose an option" }).optional(),
  state: z.enum(INDIAN_STATES, { error: "Choose your state or union territory" }),
  district: optText(80, "District"),
});

export const educationSchema = z.object({
  education_level: z.enum(EDUCATION_LEVELS, { error: "Choose your highest level of education" }),
  institution: optText(160, "Institution"),
  field_of_study: optText(120, "Field of study"),
  experience_level: z.enum(EXPERIENCE_VALUES, { error: "Choose your work experience" }),
  occupation: optText(120, "Current role"),
  linkedin_url: z
    .string()
    .trim()
    .max(300, "Link is too long")
    .refine((v) => {
      try {
        const u = new URL(v);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    }, "Enter a full link starting with https://")
    .optional(),
});

export const motivationSchema = z.object({
  focus_area: z.enum(FOCUS_AREAS, { error: "Choose the policy area you want to work on" }),
  motivation: z
    .string({ error: `Write at least ${MOTIVATION_MIN} characters` })
    .trim()
    .min(MOTIVATION_MIN, `Write at least ${MOTIVATION_MIN} characters`)
    .max(MOTIVATION_MAX, `Keep it under ${MOTIVATION_MAX} characters`),
  policy_idea: optText(POLICY_IDEA_MAX, "Policy idea"),
});

export const documentsSchema = z.object({
  cv_path: z
    .string({ error: "Upload your CV as a PDF" })
    .regex(/^incoming\/[\w.-]+\.pdf$/i, "Upload your CV as a PDF"),
});

export const reviewSchema = z.object({
  consent: z.literal(true, { error: "Please confirm the declaration to submit" }),
});

export const applicationSchema = z.object({
  ...personalSchema.shape,
  ...educationSchema.shape,
  ...motivationSchema.shape,
  ...documentsSchema.shape,
  ...reviewSchema.shape,
});

export type ApplicationInput = z.infer<typeof applicationSchema>;

export const STEPS = [
  { key: "personal", title: "Personal", blurb: "Who you are and where you're from", schema: personalSchema },
  { key: "education", title: "Education & experience", blurb: "Your studies and work so far", schema: educationSchema },
  { key: "motivation", title: "Motivation", blurb: "Why this fellowship, and what you'd work on", schema: motivationSchema },
  { key: "documents", title: "Documents", blurb: "Your CV as a PDF", schema: documentsSchema },
  { key: "review", title: "Review & submit", blurb: "Check everything, then send", schema: reviewSchema },
] as const;

/** Every field the form collects, as plain strings in the browser. */
export type ApplicationDraft = {
  full_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  gender: string;
  state: string;
  district: string;
  education_level: string;
  institution: string;
  field_of_study: string;
  experience_level: string;
  occupation: string;
  linkedin_url: string;
  focus_area: string;
  motivation: string;
  policy_idea: string;
  cv_path: string;
  cv_name: string;
  consent: boolean;
};

export const EMPTY_DRAFT: ApplicationDraft = {
  full_name: "",
  email: "",
  phone: "",
  date_of_birth: "",
  gender: "",
  state: "",
  district: "",
  education_level: "",
  institution: "",
  field_of_study: "",
  experience_level: "",
  occupation: "",
  linkedin_url: "",
  focus_area: "",
  motivation: "",
  policy_idea: "",
  cv_path: "",
  cv_name: "",
  consent: false,
};

/** Blank strings become undefined so optional fields validate the same way FormData does on the server. */
export function toCandidate(d: ApplicationDraft): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(d)) {
    if (typeof v === "string") {
      const t = v.trim();
      out[k] = t === "" ? undefined : t;
    } else out[k] = v;
  }
  return out;
}
