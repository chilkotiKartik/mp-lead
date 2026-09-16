"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition, type ComponentProps, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, FileText, Loader2, PencilLine, RotateCcw, Send, UploadCloud, X } from "lucide-react";
import { INDIAN_STATES } from "@/lib/format";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { getLenis } from "@/components/site/lenis-store";
import {
  CV_MAX_MB,
  EDUCATION_LEVELS,
  EMPTY_DRAFT,
  EXPERIENCE_LEVELS,
  FOCUS_AREAS,
  GENDERS,
  MOTIVATION_MAX,
  MOTIVATION_MIN,
  POLICY_IDEA_MAX,
  STEPS,
  toCandidate,
  type ApplicationDraft,
} from "@/app/(site)/apply/schema";
import { GhostButton, Honeypot, PrimaryButton, PublicField, PublicInput, PublicSelect, PublicTextarea, describedBy } from "../form-controls";
import { ApplySuccess } from "./ApplySuccess";

type ActionResult = { ok: boolean; message?: string; error?: string; fieldErrors?: Record<string, string>; data?: Record<string, unknown> };
type SubmitAction = (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
type Errors = Partial<Record<keyof ApplicationDraft, string>>;

const FIELD_STEP: Record<string, number> = {};
STEPS.forEach((s, i) => Object.keys(s.schema.shape).forEach((k) => (FIELD_STEP[k] = i)));

function validateStep(i: number, draft: ApplicationDraft): Errors {
  const res = STEPS[i].schema.safeParse(toCandidate(draft));
  if (res.success) return {};
  const errs: Errors = {};
  for (const issue of res.error.issues) {
    const k = String(issue.path[0]) as keyof ApplicationDraft;
    if (!errs[k]) errs[k] = issue.message;
  }
  return errs;
}

const variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 48 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -48 }),
};

export function ApplyWizard({ action, batch }: { action: SubmitAction; batch: { code: string; name: string } }) {
  const storageKey = `mplead-apply-draft:${batch.code}`;
  const [draft, setDraft] = useState<ApplicationDraft>(EMPTY_DRAFT);
  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState<Errors>({});
  const [restored, setRestored] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const loaded = useRef(false);
  const topRef = useRef<HTMLDivElement>(null);

  // Restore a saved draft (browser only).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const saved = JSON.parse(raw) as { draft?: Partial<ApplicationDraft>; step?: number; maxStep?: number };
        if (saved.draft && typeof saved.draft === "object") {
          const next = { ...EMPTY_DRAFT };
          for (const k of Object.keys(EMPTY_DRAFT) as (keyof ApplicationDraft)[]) {
            const v = saved.draft[k];
            if (typeof v === typeof EMPTY_DRAFT[k]) (next as Record<string, unknown>)[k] = v;
          }
          next.consent = false; // always re-confirm
          const hasContent = Object.entries(next).some(([k, v]) => k !== "consent" && v !== "");
          if (hasContent) {
            /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from localStorage */
            setDraft(next);
            const s = Math.min(Math.max(0, saved.step ?? 0), STEPS.length - 1);
            setStep(s);
            setMaxStep(Math.max(s, Math.min(saved.maxStep ?? s, STEPS.length - 1)));
            setRestored(true);
            /* eslint-enable react-hooks/set-state-in-effect */
          }
        }
      }
    } catch {
      // Storage unavailable (private mode, blocked): the form still works.
    }
    loaded.current = true;
  }, [storageKey]);

  // Autosave (debounced).
  useEffect(() => {
    if (!loaded.current || reference) return;
    const hasContent = Object.entries(draft).some(([k, v]) => k !== "consent" && v !== "");
    if (!hasContent) return;
    const t = window.setTimeout(() => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify({ draft: { ...draft, consent: false }, step, maxStep, at: Date.now() }));
        setSavedAt(Date.now());
      } catch {
        // ignore
      }
    }, 500);
    return () => window.clearTimeout(t);
  }, [draft, step, maxStep, storageKey, reference]);

  const set = useCallback(<K extends keyof ApplicationDraft>(key: K, value: ApplicationDraft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  }, []);

  const scrollToTop = () => {
    const el = topRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (top > -10 && top < 120) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(el, { offset: -110, duration: 0.8 });
    else window.scrollTo({ top: window.scrollY + top - 110, behavior: "smooth" });
  };

  const focusFirstError = (errs: Errors) => {
    const first = Object.keys(errs)[0];
    if (!first) return;
    window.setTimeout(() => {
      const el = document.getElementById(`apply-${first}`);
      el?.focus({ preventScroll: false });
    }, 60);
  };

  const goTo = (target: number) => {
    if (target === step) return;
    if (target > step) {
      // Must pass every step up to the target.
      for (let i = step; i < target; i++) {
        const errs = validateStep(i, draft);
        if (Object.keys(errs).length > 0) {
          if (i !== step) {
            setDir(i > step ? 1 : -1);
            setStep(i);
          }
          setErrors(errs);
          focusFirstError(errs);
          return;
        }
      }
    }
    setErrors({});
    setDir(target > step ? 1 : -1);
    setStep(target);
    setMaxStep((m) => Math.max(m, target));
    scrollToTop();
  };

  const submit = () => {
    for (let i = 0; i < STEPS.length; i++) {
      const errs = validateStep(i, draft);
      if (Object.keys(errs).length > 0) {
        setDir(i >= step ? 1 : -1);
        setStep(i);
        setErrors(errs);
        focusFirstError(errs);
        if (i !== step) toast.error(`Please fix the ${STEPS[i].title.toLowerCase()} step first.`);
        return;
      }
    }
    const fd = new FormData();
    for (const [k, v] of Object.entries(toCandidate(draft))) {
      if (k === "cv_name" || v === undefined) continue;
      fd.set(k, typeof v === "boolean" ? (v ? "on" : "") : String(v));
    }
    const honey = document.querySelector<HTMLInputElement>('input[name="website"]');
    fd.set("website", honey?.value ?? "");

    startTransition(async () => {
      let res: ActionResult;
      try {
        res = await action({ ok: false }, fd);
      } catch {
        toast.error("Network problem — your answers are saved on this device. Please try again.");
        return;
      }
      if (res.ok && typeof res.data?.ref === "string") {
        try {
          window.localStorage.removeItem(storageKey);
        } catch {
          // ignore
        }
        setReference(res.data.ref);
        toast.success("Application submitted");
        scrollToTop();
        return;
      }
      toast.error(res.error ?? "Something went wrong. Please try again.");
      if (res.fieldErrors && Object.keys(res.fieldErrors).length > 0) {
        const errs = res.fieldErrors as Errors;
        const firstStep = Math.min(...Object.keys(errs).map((k) => FIELD_STEP[k] ?? STEPS.length - 1));
        setDir(firstStep >= step ? 1 : -1);
        setStep(firstStep);
        setErrors(errs);
        focusFirstError(errs);
      }
    });
  };

  const startOver = () => {
    if (!window.confirm("Clear all answers and start a new application?")) return;
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    setDraft(EMPTY_DRAFT);
    setErrors({});
    setDir(-1);
    setStep(0);
    setMaxStep(0);
    setRestored(false);
    setSavedAt(null);
  };

  if (reference) {
    return (
      <div ref={topRef}>
        <ApplySuccess reference={reference} batchName={batch.name} email={draft.email} />
      </div>
    );
  }

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <div ref={topRef} className="scroll-mt-28">
      <Stepper step={step} maxStep={maxStep} onJump={goTo} />

      {restored && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold/30 bg-gold-soft px-4 py-3 text-[13.5px] text-ink">
          <span>We restored the draft saved on this device.</span>
          <button type="button" onClick={startOver} className="inline-flex items-center gap-1.5 font-semibold text-rajya hover:underline">
            <RotateCcw className="size-3.5" aria-hidden /> Start over
          </button>
        </div>
      )}

      <form
        noValidate
        className="relative mt-6 overflow-hidden rounded-3xl border border-line bg-card shadow-[0_30px_80px_-50px_rgba(12,21,18,0.45)]"
        onSubmit={(e) => {
          e.preventDefault();
          if (isLast) submit();
          else goTo(step + 1);
        }}
      >
        <Honeypot />
        <div className="border-b border-line px-5 py-5 sm:px-8 sm:py-6">
          <p className="eyebrow text-gold tabular">
            Step {step + 1} of {STEPS.length}
          </p>
          <h2 className="serif mt-1.5 text-[26px] leading-tight font-[450] text-ink sm:text-[30px]">{current.title}</h2>
          <p className="mt-1 text-[14px] text-ink-soft">{current.blurb}</p>
        </div>

        <div className="relative px-5 py-6 sm:px-8 sm:py-8">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={current.key}
              custom={dir}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            >
              {step === 0 && <PersonalStep draft={draft} errors={errors} set={set} />}
              {step === 1 && <EducationStep draft={draft} errors={errors} set={set} />}
              {step === 2 && <MotivationStep draft={draft} errors={errors} set={set} />}
              {step === 3 && <DocumentsStep draft={draft} errors={errors} set={set} />}
              {step === 4 && <ReviewStep draft={draft} errors={errors} set={set} onEdit={goTo} />}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-line bg-paper/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="text-center text-[12.5px] text-ink-mute sm:text-left" aria-live="polite">
            {savedAt ? "Draft saved on this device" : "Your answers are saved on this device as you type"}
          </p>
          <div className="flex gap-3">
            {step > 0 && (
              <GhostButton type="button" onClick={() => goTo(step - 1)} disabled={pending} className="flex-1 sm:flex-none">
                <ArrowLeft aria-hidden /> Back
              </GhostButton>
            )}
            <PrimaryButton type="submit" disabled={pending} className="flex-1 sm:flex-none">
              {isLast ? (
                pending ? (
                  <>
                    <Loader2 className="animate-spin" aria-hidden /> Submitting…
                  </>
                ) : (
                  <>
                    Submit application <Send aria-hidden />
                  </>
                )
              ) : (
                <>
                  Continue <ArrowRight aria-hidden />
                </>
              )}
            </PrimaryButton>
          </div>
        </div>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ stepper */

function Stepper({ step, maxStep, onJump }: { step: number; maxStep: number; onJump: (i: number) => void }) {
  const pct = (step / (STEPS.length - 1)) * 100;
  return (
    <nav aria-label="Application progress">
      <div className="relative h-1 overflow-hidden rounded-full bg-line" aria-hidden>
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-linear-to-r from-lok via-gold to-gold-bright"
          initial={false}
          animate={{ width: `${Math.max(4, pct)}%` }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
      <ol className="mt-4 grid grid-cols-5 gap-1.5 sm:gap-3">
        {STEPS.map((s, i) => {
          const done = i < step;
          const active = i === step;
          const reachable = i <= maxStep;
          return (
            <li key={s.key} className="min-w-0">
              <button
                type="button"
                onClick={() => reachable && onJump(i)}
                disabled={!reachable}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "group flex w-full min-w-0 flex-col items-center gap-2 rounded-lg py-1 text-center outline-none focus-visible:ring-2 focus-visible:ring-gold sm:flex-row sm:text-left",
                  reachable ? "cursor-pointer" : "cursor-default",
                )}
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full border text-[12.5px] font-bold tabular transition-colors duration-300",
                    active && "border-ink bg-ink text-paper",
                    done && "border-lok bg-lok text-paper",
                    !active && !done && (reachable ? "border-ink/30 bg-card text-ink" : "border-line bg-card text-ink-mute"),
                  )}
                >
                  {done ? <Check className="size-4" aria-hidden /> : i + 1}
                </span>
                <span
                  className={cn(
                    "hidden min-w-0 text-[12.5px] leading-tight font-semibold sm:block",
                    active ? "text-ink" : reachable ? "text-ink-soft group-hover:text-ink" : "text-ink-mute",
                  )}
                >
                  {s.title}
                </span>
                <span className="sr-only">
                  {`Step ${i + 1}: ${s.title}`}
                  {done ? " (complete)" : active ? " (current)" : ""}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-center text-[13px] font-semibold text-ink sm:hidden">{STEPS[step].title}</p>
    </nav>
  );
}

/* ------------------------------------------------------------------ steps */

type StepProps = {
  draft: ApplicationDraft;
  errors: Errors;
  set: <K extends keyof ApplicationDraft>(key: K, value: ApplicationDraft[K]) => void;
};

function TextField({
  name,
  label,
  draft,
  errors,
  set,
  hint,
  required,
  className,
  ...input
}: StepProps & {
  name: keyof ApplicationDraft;
  label: string;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
} & Omit<ComponentProps<"input">, "name" | "value" | "onChange">) {
  const id = `apply-${name}`;
  return (
    <PublicField id={id} label={label} hint={hint} error={errors[name]} required={required} optional={!required} className={className}>
      <PublicInput
        {...describedBy(id, errors[name], hint)}
        name={name}
        value={String(draft[name] ?? "")}
        onChange={(e) => set(name, e.target.value as never)}
        aria-required={required || undefined}
        {...input}
      />
    </PublicField>
  );
}

function SelectField({
  name,
  label,
  options,
  draft,
  errors,
  set,
  hint,
  required,
  placeholder = "Select…",
  className,
}: StepProps & {
  name: keyof ApplicationDraft;
  label: string;
  options: readonly (string | { value: string; label: string })[];
  hint?: ReactNode;
  required?: boolean;
  placeholder?: string;
  className?: string;
}) {
  const id = `apply-${name}`;
  return (
    <PublicField id={id} label={label} hint={hint} error={errors[name]} required={required} optional={!required} className={className}>
      <PublicSelect
        {...describedBy(id, errors[name], hint)}
        name={name}
        value={String(draft[name] ?? "")}
        onChange={(e) => set(name, e.target.value as never)}
        options={options}
        placeholder={placeholder}
        aria-required={required || undefined}
        className={draft[name] ? "" : "text-ink-mute"}
      />
    </PublicField>
  );
}

const MAX_DOB = `${new Date().getFullYear() - 16}-12-31`;

function PersonalStep(p: StepProps) {
  const maxDob = MAX_DOB;
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <TextField {...p} name="full_name" label="Full name" required autoComplete="name" className="sm:col-span-2" hint="As it appears on your ID documents." />
      <TextField {...p} name="email" label="Email" type="email" required autoComplete="email" inputMode="email" hint="We'll use this for every update. You'll need it to track your application." />
      <TextField {...p} name="phone" label="Mobile number" type="tel" required autoComplete="tel" inputMode="tel" placeholder="98765 43210" />
      <TextField {...p} name="date_of_birth" label="Date of birth" type="date" max={maxDob} autoComplete="bday" />
      <SelectField {...p} name="gender" label="Gender" options={GENDERS} placeholder="Prefer to skip" />
      <SelectField {...p} name="state" label="State / union territory" options={INDIAN_STATES} required placeholder="Select your state…" />
      <TextField {...p} name="district" label="District" autoComplete="address-level2" maxLength={80} />
    </div>
  );
}

function EducationStep(p: StepProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <SelectField {...p} name="education_level" label="Highest education" options={EDUCATION_LEVELS} required />
      <TextField {...p} name="field_of_study" label="Field of study" placeholder="e.g. Economics" maxLength={120} />
      <TextField {...p} name="institution" label="College / university" autoComplete="organization" maxLength={160} className="sm:col-span-2" />
      <SelectField {...p} name="experience_level" label="Work experience" options={EXPERIENCE_LEVELS} required hint="Full-time work, including internships longer than three months." />
      <TextField {...p} name="occupation" label="Current role" placeholder="e.g. Final-year student, Analyst" maxLength={120} />
      <TextField
        {...p}
        name="linkedin_url"
        label="LinkedIn profile"
        type="url"
        inputMode="url"
        placeholder="https://www.linkedin.com/in/…"
        className="sm:col-span-2"
        hint="A LinkedIn or portfolio link helps reviewers see your work."
      />
    </div>
  );
}

function Counter({ value, min, max }: { value: number; min?: number; max: number }) {
  const short = min !== undefined && value < min;
  const near = value > max * 0.9;
  return (
    <span className={cn("text-[12px] font-semibold tabular", value > max ? "text-bad" : near ? "text-warn" : short ? "text-ink-mute" : "text-ok")} aria-live="polite">
      {short ? `${value} / ${min} min` : `${value.toLocaleString("en-IN")} / ${max.toLocaleString("en-IN")}`}
    </span>
  );
}

function MotivationStep({ draft, errors, set }: StepProps) {
  const len = draft.motivation.trim().length;
  const ideaLen = draft.policy_idea.trim().length;
  return (
    <div className="grid gap-6">
      <SelectField
        draft={draft}
        errors={errors}
        set={set}
        name="focus_area"
        label="Policy area you'd most like to work on"
        options={FOCUS_AREAS}
        required
        hint="Your field project is refined with a mentor later — pick the area closest to your interest."
      />
      <PublicField
        id="apply-motivation"
        label="Why do you want to join MP LEAD?"
        required
        error={errors.motivation}
        hint="Tell us what draws you to public policy, what you've done about it so far, and what you hope to take back. Plain language is best."
        counter={<Counter value={len} min={MOTIVATION_MIN} max={MOTIVATION_MAX} />}
      >
        <PublicTextarea
          {...describedBy("apply-motivation", errors.motivation, "hint")}
          name="motivation"
          rows={9}
          maxLength={MOTIVATION_MAX + 200}
          value={draft.motivation}
          onChange={(e) => set("motivation", e.target.value)}
          aria-required
        />
      </PublicField>
      <PublicField
        id="apply-policy_idea"
        label="A policy problem you'd like to investigate"
        optional
        error={errors.policy_idea}
        hint="One problem you've seen first-hand, and a first idea of how you'd study it."
        counter={<Counter value={ideaLen} max={POLICY_IDEA_MAX} />}
      >
        <PublicTextarea
          {...describedBy("apply-policy_idea", errors.policy_idea, "hint")}
          name="policy_idea"
          rows={5}
          maxLength={POLICY_IDEA_MAX + 100}
          value={draft.policy_idea}
          onChange={(e) => set("policy_idea", e.target.value)}
        />
      </PublicField>
    </div>
  );
}

function fmtSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function DocumentsStep({ draft, errors, set }: StepProps) {
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [size, setSize] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const error = errors.cv_path;

  async function upload(file: File) {
    const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
    if (!isPdf) {
      toast.error("Please upload your CV as a PDF file.");
      return;
    }
    if (file.size > CV_MAX_MB * 1024 * 1024) {
      toast.error(`That file is ${fmtSize(file.size)}. The limit is ${CV_MAX_MB} MB.`);
      return;
    }
    if (file.size === 0) {
      toast.error("That file is empty.");
      return;
    }
    setBusy(true);
    const base = file.name.replace(/\.pdf$/i, "").replace(/[^\w.-]+/g, "_").slice(0, 60) || "cv";
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const key = `incoming/${id}-${base}.pdf`;
    try {
      const { error: upErr } = await createClient().storage.from("applications").upload(key, file, { contentType: "application/pdf", upsert: false });
      if (upErr) throw upErr;
      set("cv_path", key);
      set("cv_name", file.name);
      setSize(file.size);
      toast.success("CV uploaded");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      toast.error(msg ? `Upload failed: ${msg}` : "Upload failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6">
      <div>
        <p id="apply-cv-label" className="text-[13.5px] font-semibold text-ink">
          Curriculum vitae <span className="text-rajya" aria-hidden>*</span>
        </p>
        <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
          PDF only, up to {CV_MAX_MB} MB. Two pages is plenty — education, work, and anything you&apos;ve done in public life.
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void upload(f);
          e.target.value = "";
        }}
      />

      {draft.cv_path ? (
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-lok/25 bg-lok-soft/60 p-4 sm:p-5">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-card text-rajya shadow-sm">
            <FileText className="size-6" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14.5px] font-semibold text-ink">{draft.cv_name || draft.cv_path.split("/").pop()}</p>
            <p className="text-[12.5px] text-lok">
              <Check className="mr-1 inline size-3.5" aria-hidden />
              Uploaded{size ? ` · ${fmtSize(size)}` : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <GhostButton type="button" className="h-10 px-4 text-[13px]" onClick={() => inputRef.current?.click()} disabled={busy}>
              {busy ? <Loader2 className="animate-spin" aria-hidden /> : <UploadCloud aria-hidden />} Replace
            </GhostButton>
            <button
              type="button"
              aria-label="Remove CV"
              onClick={() => {
                set("cv_path", "");
                set("cv_name", "");
                setSize(null);
              }}
              className="grid size-10 place-items-center rounded-full border border-line bg-card text-ink-soft hover:border-bad hover:text-bad"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      ) : (
        <button
          id="apply-cv_path"
          type="button"
          disabled={busy}
          aria-labelledby="apply-cv-label"
          aria-describedby={error ? "apply-cv_path-error" : undefined}
          aria-invalid={error ? true : undefined}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            const f = e.dataTransfer.files?.[0];
            if (f) void upload(f);
          }}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors outline-none focus-visible:ring-4 focus-visible:ring-gold/25",
            error ? "border-bad/60 bg-bad-soft/40" : drag ? "border-gold bg-gold-soft" : "border-line bg-paper/50 hover:border-gold hover:bg-gold-soft/50",
          )}
        >
          <span className="grid size-14 place-items-center rounded-full bg-card text-gold shadow-sm">
            {busy ? <Loader2 className="size-6 animate-spin" aria-hidden /> : <UploadCloud className="size-6" aria-hidden />}
          </span>
          <span className="mt-1 text-[15px] font-semibold text-ink">{busy ? "Uploading your CV…" : "Choose a PDF or drag it here"}</span>
          <span className="text-[12.5px] text-ink-mute">PDF · max {CV_MAX_MB} MB</span>
        </button>
      )}
      {error && (
        <p id="apply-cv_path-error" role="alert" className="-mt-3 text-[12.5px] font-semibold text-bad">
          {error}
        </p>
      )}
      <p className="text-[12.5px] leading-relaxed text-ink-mute">
        Your CV is stored privately and is only visible to the selection team. See the{" "}
        <Link href="/privacy" className="font-semibold text-lok underline-offset-2 hover:underline">
          privacy notice
        </Link>
        .
      </p>
    </div>
  );
}

function ReviewStep({ draft, errors, set, onEdit }: StepProps & { onEdit: (i: number) => void }) {
  const exp = EXPERIENCE_LEVELS.find((e) => e.value === draft.experience_level)?.label ?? draft.experience_level;
  const groups: { step: number; title: string; rows: [string, string][] }[] = [
    {
      step: 0,
      title: "Personal",
      rows: [
        ["Name", draft.full_name],
        ["Email", draft.email],
        ["Mobile", draft.phone],
        ["Date of birth", draft.date_of_birth ? new Date(`${draft.date_of_birth}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : ""],
        ["Gender", draft.gender],
        ["Location", [draft.district, draft.state].filter(Boolean).join(", ")],
      ],
    },
    {
      step: 1,
      title: "Education & experience",
      rows: [
        ["Education", [draft.education_level, draft.field_of_study].filter(Boolean).join(" · ")],
        ["Institution", draft.institution],
        ["Experience", exp],
        ["Current role", draft.occupation],
        ["LinkedIn", draft.linkedin_url],
      ],
    },
    {
      step: 2,
      title: "Motivation",
      rows: [
        ["Policy area", draft.focus_area],
        ["Why MP LEAD", draft.motivation],
        ["Policy problem", draft.policy_idea],
      ],
    },
    { step: 3, title: "Documents", rows: [["CV", draft.cv_name || (draft.cv_path ? "Uploaded" : "")]] },
  ];

  return (
    <div className="grid gap-5">
      {groups.map((g) => (
        <section key={g.title} className="rounded-2xl border border-line bg-paper/40">
          <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
            <h3 className="text-[13px] font-bold tracking-[0.08em] text-ink uppercase">{g.title}</h3>
            <button type="button" onClick={() => onEdit(g.step)} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-lok hover:underline">
              <PencilLine className="size-3.5" aria-hidden /> Edit
            </button>
          </header>
          <dl className="divide-y divide-line/70">
            {g.rows.map(([k, v]) => (
              <div key={k} className="grid gap-1 px-4 py-2.5 sm:grid-cols-[150px_1fr] sm:gap-4 sm:px-5">
                <dt className="text-[12.5px] font-semibold text-ink-mute">{k}</dt>
                <dd className={cn("min-w-0 text-[14px] break-words whitespace-pre-line text-ink", !v && "text-ink-mute italic", k === "Why MP LEAD" && "line-clamp-6")}>
                  {v || "Not provided"}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <div className={cn("rounded-2xl border p-4 sm:p-5", errors.consent ? "border-bad/50 bg-bad-soft/40" : "border-line bg-card")}>
        <label htmlFor="apply-consent" className="flex cursor-pointer items-start gap-3">
          <input
            id="apply-consent"
            type="checkbox"
            checked={draft.consent}
            onChange={(e) => set("consent", e.target.checked)}
            aria-describedby={errors.consent ? "apply-consent-error" : undefined}
            aria-invalid={errors.consent ? true : undefined}
            className="mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-[var(--lok)]"
          />
          <span className="text-[14px] leading-relaxed text-ink">
            I confirm that the information above is accurate, and I agree to MP LEAD using it to assess my application as described in the{" "}
            <Link href="/privacy" target="_blank" className="font-semibold text-lok underline underline-offset-2">
              privacy notice
            </Link>
            .
          </span>
        </label>
        {errors.consent && (
          <p id="apply-consent-error" role="alert" className="mt-2 pl-8 text-[12.5px] font-semibold text-bad">
            {errors.consent}
          </p>
        )}
      </div>
    </div>
  );
}
