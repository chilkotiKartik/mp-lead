import type { Metadata } from "next";
import Image from "next/image";
import { getSettings } from "@/lib/public-data";
import { Container, CtaLink, PageHero } from "@/components/public/primitives";
import { ScrollChakra } from "@/components/site/effects";

export const revalidate = 300;
export const metadata: Metadata = { title: "About", description: "What MP LEAD is and how the programme runs." };

const TEAM = [
  { role: "Programme office", body: "Runs selection, the calendar, attendance and the relationship with host institutions." },
  { role: "Mentors", body: "Practitioners who guide each fellow's research question, fieldwork and final recommendations." },
  { role: "Reviewers", body: "Score applications and project submissions against a published rubric." },
  { role: "Media & PR", body: "Publishes stories, news and the record of each cohort's work." },
];

export default async function AboutPage() {
  const { about, impact } = await getSettings();
  return (
    <>
      <PageHero size="lg" eyebrow="About" hindi="हमारे बारे में" title={<>A fellowship built around <em className="text-gold-bright">the real workings</em> of the state.</>} image="/media/frames/lion-capital.jpg" />
      <section className="relative overflow-hidden py-20 md:py-28">
        <div className="pointer-events-none absolute -right-32 -bottom-32 text-gold/15"><ScrollChakra className="size-[520px]" /></div>
        <Container className="relative grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h2 className="display text-[clamp(34px,4.6vw,60px)]">{about.title}</h2>
            <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-ink-soft">{about.body}</p>
            <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {[[`${impact.fellows}`, "Fellows a cohort"], [`${impact.states}`, "States"], [`${impact.women_percent}%`, "Women"], [`${impact.duration_months} mo`, "Duration"]].map(([v, l]) => (
                <div key={l}><p className="serif text-[40px] leading-none tabular">{v}</p><p className="eyebrow mt-2 text-ink-mute">{l}</p></div>
              ))}
            </div>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px]">
            <Image src="/images/mplead-group-portrait.jpg" alt="MP LEAD fellows with the programme team" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
          </div>
        </Container>
      </section>
      <section className="bg-chamber py-20 text-paper md:py-28">
        <Container>
          <p className="eyebrow mb-4 text-gold-bright">How the programme runs</p>
          <h2 className="display max-w-3xl text-[clamp(34px,4.6vw,60px)]">The people behind each cohort.</h2>
          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((t, i) => (
              <div key={t.role} className="rounded-[22px] border border-chamber-line bg-chamber-2 p-7">
                <p className="serif text-[44px] leading-none text-gold-bright tabular">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="serif mt-6 text-[24px]">{t.role}</h3>
                <p className="mt-3 text-[14.5px] leading-relaxed text-paper/65">{t.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap gap-3">
            <CtaLink href="/apply">Apply</CtaLink>
            <CtaLink href="/contact" variant="outline-light">Contact us</CtaLink>
          </div>
        </Container>
      </section>
    </>
  );
}
