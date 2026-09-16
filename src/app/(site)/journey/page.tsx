import type { Metadata } from "next";
import Image from "next/image";
import { getJourneyStages } from "@/lib/public-data";
import { Container, CtaLink, PageHero } from "@/components/public/primitives";
import { Reveal } from "@/components/site/motion";
import { stageMedia } from "@/components/site/journey-media";

export const revalidate = 300;
export const metadata: Metadata = { title: "The Journey", description: "The nine stages of the MP LEAD Fellowship, from orientation to graduation." };

export default async function JourneyPage() {
  const stages = await getJourneyStages();
  return (
    <>
      <PageHero size="lg" eyebrow="The fellowship journey" title={<>Nine stages. <em className="text-gold-bright">One transformation.</em></>}
        lead="Two months, from the first introduction to graduation into the alumni network." image="/media/frames/lok-sabha-chamber.jpg" />
      <Container className="relative py-16 md:py-24">
        <div aria-hidden className="absolute top-16 bottom-16 left-[27px] w-px bg-line md:left-1/2" />
        <ol className="flex flex-col gap-14 md:gap-20">
          {stages.map((s, i) => {
            const m = stageMedia(s);
            const flip = i % 2 === 1;
            return (
              <li key={s.stage_no} className="relative grid gap-6 pl-16 md:grid-cols-2 md:gap-16 md:pl-0">
                <span className="absolute top-0 left-0 grid size-14 place-items-center rounded-full border border-line bg-paper serif text-[20px] tabular md:left-1/2 md:-translate-x-1/2">
                  {String(s.stage_no).padStart(2, "0")}
                </span>
                <Reveal className={`md:pt-2 ${flip ? "md:order-2 md:pl-16" : "md:pr-16 md:text-right"}`}>
                  <p className="eyebrow text-gold">{s.week_label}</p>
                  <h2 className="display mt-3 text-[clamp(34px,4vw,56px)]">{s.title}</h2>
                  <p className={`mt-4 max-w-md text-[16px] leading-relaxed text-ink-soft ${flip ? "" : "md:ml-auto"}`}>{s.description}</p>
                </Reveal>
                <Reveal className={flip ? "md:order-1 md:pr-16" : "md:pl-16"}>
                  <figure className="overflow-hidden rounded-[22px] bg-chamber">
                    <div className="relative aspect-[16/10]">
                      <Image src={m.image} alt={m.alt} fill sizes="(min-width:768px) 40vw, 90vw" className="object-cover" />
                    </div>
                    <figcaption className="px-4 py-3 text-[12.5px] text-paper/60">{m.caption}</figcaption>
                  </figure>
                </Reveal>
              </li>
            );
          })}
        </ol>
        <div className="mt-20 flex flex-wrap justify-center gap-3">
          <CtaLink href="/apply" variant="ink">Apply now</CtaLink>
          <CtaLink href="/fellowship" variant="outline" arrow={false}>About the fellowship</CtaLink>
        </div>
      </Container>
    </>
  );
}
