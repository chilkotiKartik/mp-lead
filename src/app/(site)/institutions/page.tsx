import type { Metadata } from "next";
import Image from "next/image";
import { Container, CtaLink, PageHero, SectionHeading } from "@/components/public/primitives";
import { Reveal } from "@/components/site/motion";
import { exposureBeats } from "@/lib/content";

export const metadata: Metadata = { title: "Institutions", description: "The constitutional offices and ministries MP LEAD fellows engage with." };

const PLACES = [
  { name: "Lok Sabha", hindi: "लोक सभा", tag: "House of the People", body: "Question hour, debates and the committee rooms where bills are examined line by line.", image: "/media/frames/lok-sabha-hemicycle.jpg", accent: "text-[#9fd8bf]" },
  { name: "Rajya Sabha", hindi: "राज्य सभा", tag: "Council of States", body: "The house that represents the states — revision, review and the voice of the federation.", image: "/media/frames/rajya-sabha-hemicycle.jpg", accent: "text-[#f3b7a8]" },
  { name: "Rashtrapati Bhavan", hindi: "राष्ट्रपति भवन", tag: "The Presidential Estate", body: "The constitutional head of the Union and the protocol that surrounds the office.", image: "/images/inst-rashtrapati-bhavan.jpg", accent: "text-gold-bright" },
  { name: "South Block", hindi: "साउथ ब्लॉक", tag: "Ministries & Cabinet Secretariat", body: "Where files move between desks and decisions are assembled before they reach the public.", image: "/images/inst-south-block.jpg", accent: "text-gold-bright" },
  { name: "Supreme Court of India", hindi: "सर्वोच्च न्यायालय", tag: "Constitutional institutions", body: "How constitutional questions are argued, and how judgments shape administration.", image: "/images/inst-supreme-court.jpg", accent: "text-gold-bright" },
];

export default function InstitutionsPage() {
  return (
    <>
      <PageHero size="lg" eyebrow="Institutional exposure" title={<>Access. Observation. <em className="text-gold-bright">Perspective.</em></>}
        lead="MP LEAD fellows engage directly with constitutional offices and ministries — observing process, not performing politics." image="/media/frames/facade.jpg" />
      <section className="py-16 md:py-24">
        <Container className="flex flex-col gap-6">
          {PLACES.map((p) => (
            <Reveal key={p.name}>
              <article className="relative isolate overflow-hidden rounded-[28px] bg-chamber text-paper">
                <Image src={p.image} alt={p.name} fill sizes="100vw" className="-z-10 object-cover opacity-55" />
                <div className="absolute inset-0 -z-10 bg-linear-to-r from-chamber via-chamber/80 to-transparent" />
                <div className="max-w-xl p-8 md:p-14">
                  <p className="eyebrow text-paper/60">{p.tag}</p>
                  <h2 className="display mt-3 text-[clamp(38px,5vw,72px)]">{p.name}</h2>
                  <p className={`hindi mt-1 text-[22px] ${p.accent}`}>{p.hindi}</p>
                  <p className="mt-5 text-[16px] leading-relaxed text-paper/75">{p.body}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </Container>
      </section>
      <section className="bg-paper-dim py-20 md:py-28">
        <Container>
          <SectionHeading eyebrow="How exposure works" title="Four beats, every visit." />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {exposureBeats.map((b, i) => (
              <div key={b.beat} className="rounded-[22px] bg-card p-7">
                <p className="serif text-[44px] leading-none text-gold tabular">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="serif mt-5 text-[26px]">{b.beat}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft">{b.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10"><CtaLink href="/apply" variant="ink">Apply for the fellowship</CtaLink></div>
        </Container>
      </section>
    </>
  );
}
