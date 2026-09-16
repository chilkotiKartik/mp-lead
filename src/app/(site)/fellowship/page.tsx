import type { Metadata } from "next";
import Image from "next/image";
import { Award, BookOpenCheck, Compass, Landmark, MapPinned, Users } from "lucide-react";
import { getJourneyStages, getOpenBatch, getSettings } from "@/lib/public-data";
import { Container, CtaLink, PageHero, SectionHeading } from "@/components/public/primitives";
import { Reveal } from "@/components/site/motion";
import { fmtDate } from "@/lib/format";

export const revalidate = 300;
export const metadata: Metadata = { title: "The Fellowship", description: "Tracks, eligibility, selection and what MP LEAD fellows leave with." };

const TRACKS = [
  { icon: Landmark, tone: "text-lok", title: "Legislative exposure", body: "Question hour, committees, bills and the research that feeds them — observed from inside Parliament." },
  { icon: Compass, tone: "text-rajya", title: "Administrative development", body: "How ministries and district offices turn a decision into delivery: files, budgets, people and timelines." },
  { icon: MapPinned, tone: "text-gold", title: "Field research", body: "Two weeks in a project district: interviews, site visits and data that test a real policy question." },
  { icon: Users, tone: "text-info", title: "Mentorship", body: "Every fellow is paired with a practitioner who guides the research question through to recommendations." },
];

const SELECTION = [
  { n: "01", title: "Apply online", body: "Five short steps and a CV. You get a reference code to track your status." },
  { n: "02", title: "Screening", body: "The programme office checks every application for eligibility and completeness." },
  { n: "03", title: "Review & interview", body: "Reviewers score shortlisted applications on a rubric; finalists meet a panel." },
  { n: "04", title: "Selection", body: "The cohort is chosen for strength and for range of states, disciplines and backgrounds." },
];

const OUTCOMES = [
  { icon: Award, title: "Verifiable certificate", body: "Issued to fellows who meet attendance and submission requirements, with a public verification page." },
  { icon: BookOpenCheck, title: "Letter of recommendation", body: "Issued on merit, based on your project and conduct through the fellowship." },
  { icon: Users, title: "Alumni network", body: "Graduates join the MP LEAD alumni network and its events, projects and updates." },
];

export default async function FellowshipPage() {
  const [{ impact }, batch, stages] = await Promise.all([getSettings(), getOpenBatch(), getJourneyStages()]);
  return (
    <>
      <PageHero size="lg" eyebrow="The MP LEAD Fellowship" title={<>Two months inside <em className="text-gold-bright">the machinery</em> of government.</>}
        lead={`A small, deliberately diverse cohort of ${impact.fellows} fellows — placed inside the institutions that run the republic, with training, mentorship and a real field project.`}
        image="/media/frames/facade.jpg">
        <div className="flex flex-wrap gap-3">
          <CtaLink href="/apply">{batch ? `Apply for ${batch.name}` : "Applications"}</CtaLink>
          <CtaLink href="/journey" variant="outline-light" arrow={false}>See the nine stages</CtaLink>
        </div>
      </PageHero>

      <section className="py-20 md:py-28">
        <Container>
          <SectionHeading eyebrow="Four tracks" title={<>What fellows <em className="text-lok">actually do.</em></>} />
          <Reveal stagger={0.08} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TRACKS.map((t) => (
              <div key={t.title} className="rounded-[22px] border border-line bg-card p-7 transition-shadow hover:shadow-[0_20px_60px_-35px_rgba(12,21,18,0.45)]">
                <t.icon className={`size-7 ${t.tone}`} />
                <h3 className="serif mt-6 text-[25px] leading-tight">{t.title}</h3>
                <p className="mt-3 text-[14.5px] leading-relaxed text-ink-soft">{t.body}</p>
              </div>
            ))}
          </Reveal>
        </Container>
      </section>

      <section className="bg-chamber py-20 text-paper md:py-28">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px]">
            <Image src="/images/mplead-interview.jpg" alt="A fellow in conversation with the selection panel" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
          </div>
          <div>
            <SectionHeading tone="dark" eyebrow="Selection" title="How the cohort is chosen." lead={`From ${impact.applicants.toLocaleString("en-IN")}+ applications to a cohort of ${impact.fellows}.`} />
            <ol className="flex flex-col divide-y divide-chamber-line border-y border-chamber-line">
              {SELECTION.map((s) => (
                <li key={s.n} className="grid grid-cols-[56px_1fr] gap-4 py-6">
                  <span className="serif text-[34px] leading-none text-gold-bright tabular">{s.n}</span>
                  <div>
                    <h3 className="serif text-[22px]">{s.title}</h3>
                    <p className="mt-1 text-[14.5px] text-paper/65">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <section className="py-20 md:py-28">
        <Container>
          <SectionHeading eyebrow="The programme" title="Nine stages, week by week." action={<CtaLink href="/journey" variant="outline">Full journey</CtaLink>} />
          <ol className="grid gap-3 sm:grid-cols-3">
            {stages.map((s) => (
              <li key={s.stage_no} className="flex gap-4 rounded-2xl border border-line bg-card p-5">
                <span className="serif text-[30px] leading-none text-gold tabular">{String(s.stage_no).padStart(2, "0")}</span>
                <div>
                  <p className="font-bold">{s.title}</p>
                  <p className="text-[13px] text-ink-mute">{s.week_label}</p>
                </div>
              </li>
            ))}
          </ol>
          {batch && (
            <p className="mt-8 rounded-2xl bg-gold-soft px-6 py-4 text-[15px]">
              <strong>{batch.name}</strong> runs {fmtDate(batch.starts_on, { day: "numeric", month: "long", year: "numeric" })} – {fmtDate(batch.ends_on, { day: "numeric", month: "long", year: "numeric" })}. Applications are open now.
            </p>
          )}
        </Container>
      </section>

      <section className="border-t border-line bg-paper-dim py-20 md:py-28">
        <Container>
          <SectionHeading eyebrow="What you leave with" title="Credentials that can be checked." />
          <div className="grid gap-4 md:grid-cols-3">
            {OUTCOMES.map((o) => (
              <div key={o.title} className="rounded-[22px] bg-card p-7">
                <o.icon className="size-7 text-gold" />
                <h3 className="serif mt-5 text-[24px]">{o.title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft">{o.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <CtaLink href="/apply" variant="ink">Start your application</CtaLink>
            <CtaLink href="/faq" variant="outline" arrow={false}>Read the FAQ</CtaLink>
          </div>
        </Container>
      </section>
    </>
  );
}
