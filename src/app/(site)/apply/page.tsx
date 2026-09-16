import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, CheckCircle2, Clock, FileText, HelpCircle, Lock, PenLine, Search } from "lucide-react";
import { getOpenBatch, getSettings } from "@/lib/public-data";
import { fmtDate } from "@/lib/format";
import { Container, CtaLink, PageHero } from "@/components/public/primitives";
import { ApplyWizard } from "@/components/public/apply/ApplyWizard";
import { submitApplication } from "./actions";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Apply",
  description: "Apply to the MP LEAD Fellowship — a two-month immersion into Parliament, ministries and districts. Five short steps; track your status with a reference code.",
  alternates: { canonical: "/apply" },
};

const CHECKLIST = [
  { icon: <Clock />, title: "About 20 minutes", body: "Your answers are saved on this device, so you can come back to finish." },
  { icon: <FileText />, title: "Your CV as a PDF", body: "Up to 5 MB. Two pages is plenty." },
  { icon: <PenLine />, title: "A short motivation", body: "At least 100 characters on why you want to do this — in your own words." },
];

export default async function ApplyPage() {
  const [batch, settings] = await Promise.all([getOpenBatch(), getSettings()]);

  if (!batch) {
    return (
      <>
        <PageHero
          size="sm"
          eyebrow="Applications"
          hindi="आवेदन"
          title={
            <>
              Applications are <em className="text-gold-bright">closed</em> right now.
            </>
          }
          lead="The call for the next batch is published on this page and in News when it opens. If you have already applied, you can still check your status."
        >
          <div className="flex flex-wrap gap-3">
            <CtaLink href="/apply/track">Track an application</CtaLink>
            <CtaLink href="/news" variant="outline-light" arrow={false}>
              Read announcements
            </CtaLink>
          </div>
        </PageHero>
        <section className="py-14 md:py-20">
          <Container className="grid gap-5 md:grid-cols-3">
            {[
              { href: "/fellowship", title: "Understand the fellowship", body: "Tracks, eligibility and how selection works." },
              { href: "/faq", title: "Read the FAQ", body: "Answers to the questions applicants ask most." },
              { href: "/contact", title: "Write to the programme office", body: "We reply to every message from the contact form." },
            ].map((c) => (
              <Link key={c.href} href={c.href} className="group rounded-2xl border border-line bg-card p-6 transition-colors hover:border-ink/30">
                <p className="serif text-[22px] leading-snug text-ink group-hover:text-lok">{c.title}</p>
                <p className="mt-2 text-[14px] text-ink-soft">{c.body}</p>
              </Link>
            ))}
          </Container>
        </section>
      </>
    );
  }

  const dates = batch.starts_on && batch.ends_on ? `${fmtDate(batch.starts_on)} – ${fmtDate(batch.ends_on)}` : batch.starts_on ? `From ${fmtDate(batch.starts_on)}` : null;

  return (
    <>
      <PageHero
        size="sm"
        eyebrow={`${batch.name} · Applications open`}
        hindi="आवेदन"
        title={
          <>
            Apply to <em className="text-gold-bright">MP LEAD.</em>
          </>
        }
        lead="Five short steps. At the end you'll get a reference code — use it with your email to follow your application through selection."
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[14px] text-paper/80">
          <span className="inline-flex items-center gap-2">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold-bright opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2.5 rounded-full bg-gold-bright" />
            </span>
            <span className="font-semibold text-paper">{batch.name}</span>
          </span>
          {dates && (
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="size-4 text-gold-bright" aria-hidden />
              Fellowship runs {dates}
            </span>
          )}
        </div>
      </PageHero>

      <section className="py-10 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
          <div className="min-w-0">
            <ApplyWizard action={submitApplication} batch={{ code: batch.code, name: batch.name }} />
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-line bg-card p-6">
              <h2 className="eyebrow text-ink-mute">Before you start</h2>
              <ul className="mt-5 space-y-5">
                {CHECKLIST.map((c) => (
                  <li key={c.title} className="flex gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gold-soft text-gold [&_svg]:size-4">{c.icon}</span>
                    <div>
                      <p className="text-[14px] font-semibold text-ink">{c.title}</p>
                      <p className="text-[13px] leading-relaxed text-ink-soft">{c.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-chamber p-6 text-paper">
              <h2 className="serif text-[21px] leading-snug">Already applied?</h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-paper/65">Enter your reference code and email to see where your application stands.</p>
              <CtaLink href="/apply/track" className="mt-5 h-11 w-full">
                Track application
              </CtaLink>
            </div>

            <div className="rounded-2xl border border-line bg-card p-6">
              <ul className="space-y-3 text-[14px]">
                <li>
                  <Link href="/faq" className="inline-flex items-center gap-2 font-semibold text-ink hover:text-lok">
                    <HelpCircle className="size-4 text-gold" aria-hidden /> Eligibility and selection FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="inline-flex items-center gap-2 font-semibold text-ink hover:text-lok">
                    <Lock className="size-4 text-gold" aria-hidden /> How we use your data
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="inline-flex items-center gap-2 font-semibold text-ink hover:text-lok">
                    <Search className="size-4 text-gold" aria-hidden /> Ask the programme office
                  </Link>
                </li>
              </ul>
              {settings.contact.email && (
                <p className="mt-4 border-t border-line pt-4 text-[13px] text-ink-soft">
                  Or email{" "}
                  <a className="font-semibold text-lok hover:underline" href={`mailto:${settings.contact.email}`}>
                    {settings.contact.email}
                  </a>
                </p>
              )}
            </div>

            <p className="flex items-start gap-2 px-1 text-[12.5px] leading-relaxed text-ink-mute">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-lok" aria-hidden />
              One application per email address per batch.
            </p>
          </aside>
        </Container>
      </section>
    </>
  );
}
