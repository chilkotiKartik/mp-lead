"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { CopyButton } from "../ShareLinks";

const NEXT_STEPS = [
  { title: "Screening", body: "The selection team checks every application against the eligibility criteria." },
  { title: "Shortlist and review", body: "Shortlisted applications are scored by reviewers against a common rubric." },
  { title: "Interview", body: "Finalists are invited to a panel interview. The date appears on your tracking page." },
  { title: "Decision", body: "Your tracking page shows the outcome as soon as it is recorded." },
];

export function ApplySuccess({ reference, batchName, email }: { reference: string; batchName: string; email: string }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-card shadow-[0_30px_80px_-50px_rgba(12,21,18,0.45)]">
      <div className="relative isolate overflow-hidden bg-chamber px-6 py-10 text-center text-paper sm:px-10 sm:py-14">
        <div aria-hidden className="chamber-pattern absolute inset-0 -z-10 opacity-70" />
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 18 }}
          className="mx-auto grid size-20 place-items-center rounded-full border-2 border-gold-bright bg-gold-bright/10"
        >
          <Check className="size-9 text-gold-bright" strokeWidth={2.5} aria-hidden />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.5 }}>
          <p className="eyebrow mt-6 text-gold-bright">{batchName} · Application received</p>
          <h2 className="display mt-3 text-[clamp(32px,5vw,52px)]">Thank you for applying.</h2>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-paper/70" role="status">
            Your application is in. Keep the reference code below — with <span className="font-semibold text-paper">{email}</span>, it is how you
            track your status.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="mx-auto mt-8 flex max-w-md flex-col items-center gap-4 rounded-2xl border border-chamber-line bg-chamber-2 px-6 py-6"
        >
          <span className="eyebrow text-paper/55">Reference code</span>
          <span className="mono text-[clamp(30px,7vw,44px)] font-semibold tracking-[0.18em] text-paper select-all">{reference}</span>
          <CopyButton value={reference} label="Copy code" copiedLabel="Copied" toastMessage="Reference code copied" className="border-chamber-line bg-transparent text-paper hover:border-paper/50" />
        </motion.div>
      </div>

      <div className="grid gap-8 px-6 py-8 sm:px-10 sm:py-10 md:grid-cols-[1fr_auto] md:items-start">
        <div>
          <h3 className="eyebrow text-gold">What happens next</h3>
          <ol className="mt-4 space-y-4">
            {NEXT_STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="serif w-7 shrink-0 text-[22px] leading-none text-gold tabular">{i + 1}</span>
                <div>
                  <p className="text-[14.5px] font-semibold text-ink">{s.title}</p>
                  <p className="text-[13.5px] leading-relaxed text-ink-soft">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col gap-3 md:w-60">
          <Link
            href={`/apply/track?ref=${encodeURIComponent(reference)}`}
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[14px] font-bold text-paper transition-colors hover:bg-lok"
          >
            Track your application
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <Link
            href="/journey"
            className="inline-flex h-12 items-center justify-center rounded-full border border-line px-6 text-[14px] font-semibold text-ink hover:border-ink/40"
          >
            See the fellowship journey
          </Link>
        </div>
      </div>
    </div>
  );
}
