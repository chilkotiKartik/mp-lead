import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  getFaqs,
  getJourneyStages,
  getOpenBatch,
  getPosts,
  getPublicEvents,
  getPublishedProjects,
  getSettings,
  getWebsiteAnnouncements,
} from "@/lib/public-data";
import { fmtDate, nowMs } from "@/lib/format";
import { VideoHero } from "@/components/site/VideoHero";
import { Bicameral, type House } from "@/components/site/Bicameral";
import { Hemicycle } from "@/components/site/Hemicycle";
import { JourneyRail } from "@/components/site/JourneyRail";
import { BigMarquee } from "@/components/site/Marquee";
import { ScrollChakra, ScrubText } from "@/components/site/effects";
import { Counter, Parallax, Reveal } from "@/components/site/motion";
import { Magnetic } from "@/components/site/Magnetic";
import { ButtonLink, Container, SectionHead, mediaUrl, postHref, POST_KIND_LABEL, splitHeadline } from "@/components/site/ui";
import { stageMedia } from "@/components/site/journey-media";

export const revalidate = 300;

const HOUSES: [House, House] = [
  {
    key: "lok",
    english: "Lok Sabha",
    hindi: "लोक सभा",
    role: "House of the People",
    title: "Legislative exposure",
    body: "Fellows learn how a bill becomes law — question hour, committees, debate and the drafting that happens long before a vote.",
    points: ["Parliamentary procedure and questions", "Committee work and legislative research", "Policy briefs written for decision-makers"],
    image: "/media/frames/lok-sabha-hemicycle.jpg",
    imageAlt: "Green benches of the Lok Sabha chamber seen from above",
    inset: "/media/frames/lok-sabha-chakra.jpg",
    insetAlt: "The Ashoka Chakra on the green wall of the Lok Sabha",
    insetCaption: "Lok Sabha chamber, New Delhi",
    medallion: "/media/frames/lok-sabha-chamber.jpg",
  },
  {
    key: "rajya",
    english: "Rajya Sabha",
    hindi: "राज्य सभा",
    role: "Council of States",
    title: "Administrative development",
    body: "Beyond Parliament, fellows follow how ministries and district offices turn decisions into delivery — files, budgets and people.",
    points: ["Ministries and constitutional offices", "District administration and field visits", "Implementation, not just intention"],
    image: "/media/frames/rajya-sabha-hemicycle.jpg",
    imageAlt: "Red benches of the Rajya Sabha chamber seen from above",
    inset: "/media/frames/rajya-sabha-chakra.jpg",
    insetAlt: "The Ashoka Chakra on the wall of the Rajya Sabha",
    insetCaption: "Rajya Sabha chamber, New Delhi",
    medallion: "/media/frames/rajya-sabha-chamber.jpg",
  },
];

const INSTITUTIONS = [
  { name: "Parliament House", tag: "Lok Sabha & Rajya Sabha", image: "/media/frames/facade.jpg" },
  { name: "Rashtrapati Bhavan", tag: "The Presidential Estate", image: "/images/inst-rashtrapati-bhavan.jpg" },
  { name: "South Block", tag: "Ministries & Cabinet Secretariat", image: "/images/inst-south-block.jpg" },
  { name: "Supreme Court of India", tag: "Constitutional institutions", image: "/images/inst-supreme-court.jpg" },
];

export default async function HomePage() {
  const [settings, batch, stages, projects, posts, events, faqs, notices] = await Promise.all([
    getSettings(),
    getOpenBatch(),
    getJourneyStages(),
    getPublishedProjects(3),
    getPosts(undefined, 4),
    getPublicEvents(),
    getFaqs(),
    getWebsiteAnnouncements(4),
  ]);
  const { hero, impact } = settings;
  const now = nowMs();
  const upcoming = events.filter((e) => new Date(e.starts_at).getTime() >= now).slice(0, 3);
  const womenSeats = Math.round((impact.fellows * impact.women_percent) / 100);

  return (
    <>
      <VideoHero
        eyebrow={batch ? `MP LEAD · ${batch.name} applications open` : `MP LEAD · ${hero.eyebrow}`}
        lines={splitHeadline(hero.title, 3)}
        subtitle={hero.subtitle}
        primary={{ label: batch ? `Apply for ${batch.name}` : hero.primary_cta, href: "/apply" }}
        secondary={{ label: hero.secondary_cta, href: "/fellowship" }}
        meta={batch?.starts_on ? `Fellowship begins ${fmtDate(batch.starts_on, { day: "numeric", month: "long", year: "numeric" })}` : null}
      />

      {/* notices ticker */}
      {notices.length > 0 && (
        <div className="border-b border-line bg-gold-soft/60">
          <Container className="flex items-center gap-4 py-3 text-[13.5px]">
            <span className="eyebrow shrink-0 rounded-full bg-rajya px-2.5 py-1 text-[10px] text-paper">Notice</span>
            <div className="flex min-w-0 flex-1 gap-8 overflow-hidden">
              {notices.slice(0, 2).map((n) => (
                <span key={n.id} className="truncate">
                  <strong className="font-bold">{n.title}</strong>
                  <span className="text-ink-soft"> — {n.body}</span>
                </span>
              ))}
            </div>
          </Container>
        </div>
      )}

      {/* thesis */}
      <section className="relative overflow-hidden py-24 md:py-36">
        <div className="pointer-events-none absolute -top-24 -right-24 text-gold/15 md:-right-10">
          <ScrollChakra className="size-[340px] md:size-[520px]" turns={0.75} />
        </div>
        <Container className="relative">
          <p className="eyebrow mb-8 text-gold">
            MP LEAD · Legislative Exposure &amp; Administrative Development Fellowship
          </p>
          <ScrubText
            as="h2"
            className="display max-w-[15ch] text-[clamp(44px,7.4vw,124px)]"
            parts={[
              { text: "Two months inside" },
              { text: "the rooms", accent: true },
              { text: "where India is" },
              { text: "governed.", accent: true },
            ]}
          />
          <div className="mt-14 grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-end">
            <p className="max-w-md text-[17px] leading-relaxed text-ink-soft">
              MP LEAD places a small, deliberately diverse cohort inside Parliament, ministries and district offices — then pairs
              that access with training, mentorship and a field project that has to survive contact with the real world.
            </p>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Magnetic>
                <ButtonLink href="/fellowship" size="lg">
                  How the fellowship works
                </ButtonLink>
              </Magnetic>
              <ButtonLink href="/about" variant="ghost-light" size="lg">
                About MP LEAD
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      {/* impact numbers */}
      <section className="border-y border-line bg-card">
        <Container className="grid grid-cols-2 divide-line md:grid-cols-5 md:divide-x">
          {[
            { v: impact.applicants, s: "+", l: "Applicants" },
            { v: impact.fellows, s: "", l: "Fellows per cohort" },
            { v: impact.women_percent, s: "%", l: "Women fellows" },
            { v: impact.states, s: "", l: "States represented" },
            { v: impact.duration_months, s: "", l: "Months in the field" },
          ].map((m, i) => (
            <div key={m.l} className={`px-2 py-9 md:px-8 ${i === 4 ? "col-span-2 md:col-span-1" : ""}`}>
              <div className="serif text-[clamp(44px,5vw,76px)] leading-none font-[380] tracking-tight tabular">
                <Counter value={m.v} suffix={m.s} />
              </div>
              <div className="eyebrow mt-3 text-ink-mute">{m.l}</div>
            </div>
          ))}
        </Container>
      </section>

      {/* bicameral split */}
      <Bicameral houses={HOUSES} />

      {/* hemicycle */}
      <section className="relative overflow-hidden bg-paper py-24 md:py-32">
        <Container className="grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHead
              eyebrow="The cohort"
              title={
                <>
                  {impact.fellows} seats. <em className="text-lok">One cohort.</em>
                </>
              }
              className="lg:grid-cols-1"
            />
            <p className="mt-6 max-w-md text-[16.5px] leading-relaxed text-ink-soft">
              Every batch is chosen from thousands of applications for strength and for range — of states, disciplines and
              backgrounds. The highlighted seats show the share of women in the cohort.
            </p>
            <dl className="mt-9 grid max-w-md grid-cols-2 gap-6">
              <div>
                <dt className="eyebrow text-ink-mute">Selected from</dt>
                <dd className="serif mt-1 text-[34px] tabular">{impact.applicants.toLocaleString("en-IN")}+</dd>
              </div>
              <div>
                <dt className="eyebrow text-ink-mute">States</dt>
                <dd className="serif mt-1 text-[34px] tabular">{impact.states}</dd>
              </div>
            </dl>
            <div className="mt-9">
              <ButtonLink href="/fellows" variant="ghost-light">
                Meet the cohort
              </ButtonLink>
            </div>
          </div>
          <Hemicycle seats={impact.fellows} highlight={womenSeats} label={`${impact.fellows} fellows`} />
        </Container>
      </section>

      {/* journey */}
      <JourneyRail
        stages={stages.map((s) => {
          const m = stageMedia(s);
          return { ...s, image: m.image, alt: m.alt };
        })}
      />

      {/* institutions */}
      <section className="py-24 md:py-32">
        <Container>
          <SectionHead
            eyebrow="Institutional exposure"
            title={
              <>
                Access. Observation. <em className="text-rajya">Perspective.</em>
              </>
            }
            lede="Fellows engage directly with constitutional offices and ministries — observing process, not performing politics."
            action={<ButtonLink href="/institutions" variant="ghost-light">Explore the institutions</ButtonLink>}
          />
          <Reveal stagger={0.1} className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {INSTITUTIONS.map((inst, i) => (
              <Link
                key={inst.name}
                href="/institutions"
                className={`group relative block overflow-hidden rounded-[22px] bg-chamber ${i % 2 ? "lg:mt-16" : ""}`}
              >
                <Parallax className="relative aspect-[3/4]" amount={8}>
                  <Image src={inst.image} alt={inst.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover opacity-90 transition-opacity duration-500 group-hover:opacity-100" />
                </Parallax>
                <div className="absolute inset-0 bg-linear-to-t from-chamber via-chamber/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-paper">
                  <p className="eyebrow text-gold-bright">{inst.tag}</p>
                  <h3 className="serif mt-2 flex items-end justify-between gap-3 text-[26px] leading-tight">
                    {inst.name}
                    <ArrowUpRight className="size-5 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                  </h3>
                </div>
              </Link>
            ))}
          </Reveal>
        </Container>
      </section>

      <BigMarquee
        label="Programme values"
        className="border-y border-line bg-paper-dim py-6 md:py-8"
        itemClassName="display text-[clamp(40px,5.8vw,92px)] tracking-tight leading-tight"
        duration={45}
        items={["Access", <em key="o" className="text-lok font-normal">Observation</em>, "Learning", <em key="p" className="text-rajya font-normal">Perspective</em>, "Service"]}
      />

      {/* projects */}
      {projects.length > 0 && (
        <section className="py-24 md:py-32">
          <Container>
            <SectionHead
              eyebrow="Field projects"
              title={
                <>
                  Research that <em className="text-lok">meets the ground.</em>
                </>
              }
              action={<ButtonLink href="/projects" variant="ghost-light">All projects</ButtonLink>}
            />
            <div className="mt-14 flex flex-col gap-6">
              {projects.map((p, i) => {
                const metrics = (Array.isArray(p.metrics) ? p.metrics : []) as { value: string; label: string }[];
                return (
                  <Reveal key={p.id}>
                    <Link
                      href={`/projects/${p.slug}`}
                      className="group grid overflow-hidden rounded-[26px] border border-line bg-card transition-shadow duration-500 hover:shadow-[0_30px_80px_-40px_rgba(12,21,18,0.45)] md:grid-cols-2"
                    >
                      <div className={`relative min-h-[260px] overflow-hidden ${i % 2 ? "md:order-2" : ""}`}>
                        <Image src={mediaUrl(p.cover_url)} alt={p.title} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                        <span className="eyebrow absolute top-5 left-5 rounded-full bg-paper px-3 py-1.5 text-[10px] text-ink">{p.category}</span>
                      </div>
                      <div className="flex flex-col justify-center gap-5 p-8 md:p-12">
                        <p className="eyebrow text-ink-mute">{p.batch?.name ?? "MP LEAD"}</p>
                        <h3 className="display text-[clamp(30px,3.4vw,50px)]">{p.title}</h3>
                        <p className="max-w-lg text-[15.5px] leading-relaxed text-ink-soft">{p.summary}</p>
                        {metrics.length > 0 && (
                          <dl className="mt-2 flex flex-wrap gap-8">
                            {metrics.map((m) => (
                              <div key={m.label}>
                                <dd className="serif text-[36px] leading-none text-lok tabular">{m.value}</dd>
                                <dt className="eyebrow mt-2 text-ink-mute">{m.label}</dt>
                              </div>
                            ))}
                          </dl>
                        )}
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </Container>
        </section>
      )}

      {/* stories + events */}
      <section className="bg-chamber py-24 text-paper md:py-32">
        <Container className="grid gap-16 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <p className="eyebrow mb-5 text-gold-bright">Stories &amp; news</p>
            <h2 className="display mb-10 text-[clamp(38px,5vw,72px)]">
              Dispatches from <em className="text-gold-bright">the cohort.</em>
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {posts.map((p) => (
                <Link key={p.id} href={postHref(p.kind, p.slug)} className="group overflow-hidden rounded-[20px] border border-chamber-line bg-chamber-2">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image src={mediaUrl(p.cover_url)} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-100" />
                  </div>
                  <div className="p-5">
                    <p className="eyebrow text-gold-bright">
                      {POST_KIND_LABEL[p.kind]} · {p.read_minutes} min
                    </p>
                    <h3 className="serif mt-2 text-[21px] leading-snug">{p.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
            <div className="mt-8 flex gap-3">
              <ButtonLink href="/stories" variant="ghost-dark">
                Read stories
              </ButtonLink>
              <ButtonLink href="/news" variant="ghost-dark">
                News &amp; press
              </ButtonLink>
            </div>
          </div>
          <div>
            <p className="eyebrow mb-5 text-gold-bright">On the calendar</p>
            <ol className="flex flex-col divide-y divide-chamber-line border-y border-chamber-line">
              {(upcoming.length ? upcoming : events.slice(-3)).map((e) => (
                <li key={e.id}>
                  <Link href={`/events/${e.id}`} className="group grid grid-cols-[76px_1fr] gap-5 py-6">
                    <span className="flex flex-col items-center justify-center rounded-2xl border border-chamber-line py-3">
                      <span className="serif text-[34px] leading-none tabular">{fmtDate(e.starts_at, { day: "2-digit", month: undefined, year: undefined })}</span>
                      <span className="eyebrow mt-1 text-gold-bright">{fmtDate(e.starts_at, { month: "short", day: undefined, year: undefined })}</span>
                    </span>
                    <span>
                      <span className="serif block text-[21px] leading-snug transition-colors group-hover:text-gold-bright">{e.title}</span>
                      <span className="mt-1 block text-[13.5px] text-paper/55">{e.venue ?? "Venue to be announced"}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
            <div className="mt-8">
              <ButtonLink href="/events" variant="ghost-dark">
                All events
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      {/* faq teaser */}
      {faqs.length > 0 && (
        <section className="py-24 md:py-32">
          <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionHead eyebrow="Questions" title={<>Before you <em className="text-gold">apply.</em></>} className="lg:grid-cols-1" action={<ButtonLink href="/faq" variant="ghost-light">All questions</ButtonLink>} />
            <div className="divide-y divide-line border-y border-line">
              {faqs.slice(0, 4).map((f) => (
                <details key={f.id} className="group py-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[19px] font-semibold">
                    {f.question}
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-xl transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-ink-soft">{f.answer}</p>
                </details>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* closing CTA */}
      <section className="relative overflow-hidden bg-rajya text-paper">
        <Image src="/media/frames/rajya-sabha-hemicycle.jpg" alt="" fill sizes="100vw" className="object-cover opacity-25 mix-blend-luminosity" />
        <div className="absolute -bottom-40 -left-40 text-paper/10">
          <ScrollChakra className="size-[560px]" />
        </div>
        <Container className="relative py-28 text-center md:py-40">
          <p className="hindi mb-4 text-2xl text-gold-bright">आपकी सीट प्रतीक्षा में है</p>
          <h2 className="display mx-auto max-w-[14ch] text-[clamp(48px,8vw,132px)]">
            Your seat is <em>waiting.</em>
          </h2>
          <p className="mx-auto mt-6 max-w-lg text-[17px] text-paper/75">
            {batch ? `Applications for ${batch.name} are open.` : "Applications for the next batch open soon."} It takes about 20 minutes, and you&apos;ll get a reference code to track your application.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Magnetic>
              <ButtonLink href="/apply" variant="gold" size="lg">
                Start your application
              </ButtonLink>
            </Magnetic>
            <ButtonLink href="/apply/track" variant="ghost-dark" size="lg">
              Track an application
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
