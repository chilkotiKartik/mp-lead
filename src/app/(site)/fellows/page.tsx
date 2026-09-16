import type { Metadata } from "next";
import { getGallery, getLiveStats, getSettings } from "@/lib/public-data";
import { Container, CtaLink, PageHero, SectionHeading } from "@/components/public/primitives";
import { Gallery } from "@/components/public/Gallery";
import { Hemicycle } from "@/components/site/Hemicycle";
import { Counter } from "@/components/site/motion";

export const revalidate = 300;
export const metadata: Metadata = { title: "The Cohort", description: "Who MP LEAD fellows are and how the cohort is chosen." };

export default async function FellowsPage() {
  const [{ impact }, live, gallery] = await Promise.all([getSettings(), getLiveStats(), getGallery(24)]);
  const women = Math.round((impact.fellows * impact.women_percent) / 100);
  return (
    <>
      <PageHero size="lg" eyebrow="The cohort" title={<>{impact.fellows} voices. <em className="text-gold-bright">One republic.</em></>}
        lead="MP LEAD selects a small, deliberately diverse cohort from across India — and puts them in the rooms where governance happens." image="/images/mplead-auditorium.jpg" />
      <section className="py-20 md:py-28">
        <Container className="grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHeading eyebrow="By the numbers" title="A cohort chosen for range." />
            <dl className="grid grid-cols-2 gap-8">
              {[
                { v: impact.applicants, s: "+", l: "Applicants" },
                { v: impact.fellows, s: "", l: "Fellows per cohort" },
                { v: impact.women_percent, s: "%", l: "Women fellows" },
                { v: impact.states, s: "", l: "States represented" },
              ].map((m) => (
                <div key={m.l}>
                  <dd className="serif text-[clamp(44px,5vw,68px)] leading-none tabular"><Counter value={m.v} suffix={m.s} /></dd>
                  <dt className="eyebrow mt-2 text-ink-mute">{m.l}</dt>
                </div>
              ))}
            </dl>
            {live && (
              <p className="mt-8 text-[13.5px] text-ink-soft">
                On the platform today: {live.fellows} fellows across {live.batches} batches, {live.alumni} alumni and {live.projects} field projects.
              </p>
            )}
          </div>
          <Hemicycle seats={impact.fellows} highlight={women} label={`${impact.fellows} fellows`} />
        </Container>
      </section>
      <section className="bg-chamber py-20 text-paper md:py-28">
        <Container>
          <SectionHeading tone="dark" eyebrow="In the room" title="What the fellowship looks like." />
          <Gallery items={gallery} tone="dark" />
          <div className="mt-12 flex flex-wrap gap-3">
            <CtaLink href="/apply">Apply to join</CtaLink>
            <CtaLink href="/alumni" variant="outline-light" arrow={false}>Meet the alumni</CtaLink>
          </div>
        </Container>
      </section>
    </>
  );
}
