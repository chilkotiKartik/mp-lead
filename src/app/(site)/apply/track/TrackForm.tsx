"use client";

import { useActionState } from "react";
import { motion } from "motion/react";
import { Loader2 } from "lucide-react";
import { trackApplication, type TrackedApplication } from "./actions";
import { PUBLIC_CONTROL } from "@/components/public/form-controls";
import { STATUS, fmtDate, fmtDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const NEXT_STEP: Record<string, string> = {
  submitted: "Your application is in the queue. The programme team screens every application for eligibility first.",
  screening: "Your application is being screened. You don't need to do anything yet.",
  shortlisted: "You've been shortlisted. Reviewers are scoring shortlisted applications now; interview invitations follow.",
  on_hold: "Your application is on hold while the panel finishes reviewing others. We'll update this page when that changes.",
  interview: "You're invited to interview. Check your email for the time and joining details.",
  selected: "Congratulations — you've been selected. The programme office will email your enrolment details and sign-in.",
  rejected: "Thank you for applying. You weren't selected this time; you're welcome to apply to a future batch.",
  withdrawn: "This application was withdrawn.",
};

const PIPELINE = ["submitted", "screening", "shortlisted", "interview", "selected"];

export function TrackForm({ defaultRef }: { defaultRef: string }) {
  const [state, action, pending] = useActionState(trackApplication, { ok: false });
  const app = (state.ok ? (state.data?.application as TrackedApplication | undefined) : undefined) ?? null;
  const fe = state.fieldErrors ?? {};
  const status = app ? STATUS.application[app.status] : null;
  const reached = app ? Math.max(0, PIPELINE.indexOf(app.status === "on_hold" ? "shortlisted" : app.status)) : -1;

  return (
    <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[0.9fr_1.1fr]">
      <form action={action} className="flex h-fit flex-col gap-5 rounded-[24px] border border-line bg-card p-6 md:p-8">
        <div>
          <label htmlFor="ref" className="text-[13.5px] font-semibold">Reference code</label>
          <input id="ref" name="ref" defaultValue={defaultRef} required placeholder="e.g. 9FDD99AE" autoComplete="off" aria-invalid={fe.ref ? true : undefined}
            className={cn(PUBLIC_CONTROL, "mono mt-2 h-12 tracking-[0.2em] uppercase")} />
          {fe.ref && <p className="mt-1.5 text-[12.5px] font-semibold text-bad">{fe.ref}</p>}
        </div>
        <div>
          <label htmlFor="email" className="text-[13.5px] font-semibold">Email you applied with</label>
          <input id="email" name="email" type="email" required autoComplete="email" aria-invalid={fe.email ? true : undefined}
            className={cn(PUBLIC_CONTROL, "mt-2 h-12")} />
          {fe.email && <p className="mt-1.5 text-[12.5px] font-semibold text-bad">{fe.email}</p>}
        </div>
        {state.error && !state.ok && <p className="rounded-xl bg-bad-soft px-4 py-3 text-[13.5px] text-bad" role="alert">{state.error}</p>}
        <button disabled={pending} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[14.5px] font-bold text-paper transition-colors hover:bg-lok disabled:opacity-60">
          {pending && <Loader2 className="size-4 animate-spin" />} Check status
        </button>
        <p className="text-[12.5px] leading-relaxed text-ink-mute">Lost your code? It&apos;s in the confirmation screen you saw after submitting. Contact the programme office if you can&apos;t find it.</p>
      </form>

      <div>
        {!app ? (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-[24px] border border-dashed border-line p-10 text-center">
            <p className="serif text-[26px]">Your status will appear here.</p>
            <p className="mt-2 max-w-sm text-[14.5px] text-ink-soft">Every change the selection panel makes is recorded, so you&apos;ll see the full timeline.</p>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden rounded-[24px] border border-line bg-card">
            <div className="bg-chamber p-7 text-paper">
              <p className="eyebrow text-gold-bright">{app.batch_name ?? "MP LEAD"} · <span className="mono">{app.ref_code}</span></p>
              <h2 className="display mt-3 text-[40px]">{app.full_name}</h2>
              <p className="mt-3 inline-flex rounded-full bg-gold-bright px-3 py-1 text-[13px] font-bold text-ink">{status?.label ?? app.status}</p>
            </div>
            <div className="p-7">
              <ol className="mb-7 grid grid-cols-5 gap-1.5" aria-label="Selection stages">
                {PIPELINE.map((p, i) => (
                  <li key={p} className="flex flex-col gap-2">
                    <span className={cn("h-1.5 rounded-full", app.status === "rejected" || app.status === "withdrawn" ? "bg-line" : i <= reached ? "bg-lok" : "bg-line")} />
                    <span className={cn("text-[11px] font-semibold", i <= reached ? "text-ink" : "text-ink-mute")}>{STATUS.application[p].label}</span>
                  </li>
                ))}
              </ol>
              <p className="text-[15px] leading-relaxed text-ink-soft">{NEXT_STEP[app.status]}</p>
              {app.interview_at && (
                <p className="mt-4 rounded-xl bg-lok-soft px-4 py-3 text-[14px] text-lok">Interview scheduled for <strong>{fmtDateTime(app.interview_at)}</strong> IST.</p>
              )}
              <h3 className="eyebrow mt-8 mb-4 text-ink-mute">Timeline</h3>
              <ol className="relative border-l border-line pl-6">
                {app.timeline.map((t, i) => (
                  <li key={i} className="relative pb-5 last:pb-0">
                    <span className="absolute top-1 -left-[29px] size-2.5 rounded-full bg-gold ring-4 ring-card" />
                    <p className="text-[14.5px] font-semibold">{STATUS.application[t.status]?.label ?? t.status}</p>
                    <p className="text-[12.5px] text-ink-mute">{fmtDate(t.at, { day: "numeric", month: "long", year: "numeric" })}</p>
                  </li>
                ))}
              </ol>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
