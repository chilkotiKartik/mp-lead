"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { getGsap, MOTION_OK, useIsoLayoutEffect } from "./gsap";
import { Chakra } from "./brand";

export type RailStage = {
  stage_no: number;
  title: string;
  week_label: string;
  description: string;
  image: string;
  alt: string;
};

/**
 * The nine stages as a pinned horizontal track on desktop (scroll moves the
 * track sideways while the chakra turns and a progress rule fills). On small
 * screens and with reduced motion it is a plain swipeable row.
 */
export function JourneyRail({ stages }: { stages: RailStage[] }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const el = section.current;
    const tr = track.current;
    if (!el || !tr) return;
    const gsap = getGsap();
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const getDistance = () => Math.max(0, tr.scrollWidth - window.innerWidth + 160);
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${getDistance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });

      tl.to(tr, { x: () => -getDistance(), ease: "none" }, 0)
        .to("[data-rail-chakra]", { rotation: 540, ease: "none" }, 0)
        .fromTo("[data-rail-progress]", { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0);

      gsap.utils.toArray<HTMLElement>("[data-rail-card] img").forEach((img) => {
        gsap.fromTo(
          img,
          { scale: 1.18 },
          {
            scale: 1.02,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top top", end: () => `+=${getDistance()}`, scrub: true },
          },
        );
      });
    });

    return () => mm.revert();
  }, [stages.length]);

  const scrollByAmount = (direction: number) => {
    if (track.current) {
      track.current.scrollBy({ left: direction * 400, behavior: "smooth" });
    }
  };

  return (
    <section ref={section} className="relative isolate overflow-hidden bg-chamber py-16 text-paper lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:py-12">
      <div className="chamber-pattern pointer-events-none absolute inset-0 opacity-70" />
      <div className="relative mx-auto mb-8 flex w-full max-w-[1440px] items-end justify-between gap-6 px-4 sm:px-6 lg:mb-10 lg:px-10">
        <div>
          <p className="eyebrow mb-3 text-gold-bright">The fellowship journey · यात्रा</p>
          <h2 className="display text-[clamp(38px,5.5vw,88px)]">
            Nine stages. <em className="text-gold-bright">One republic.</em>
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => scrollByAmount(-1)}
              aria-label="Previous stage"
              className="flex size-10 items-center justify-center rounded-full border border-chamber-line bg-chamber-2 text-paper/80 transition-colors hover:border-gold-bright/60 hover:text-paper"
            >
              ←
            </button>
            <button
              onClick={() => scrollByAmount(1)}
              aria-label="Next stage"
              className="flex size-10 items-center justify-center rounded-full border border-chamber-line bg-chamber-2 text-paper/80 transition-colors hover:border-gold-bright/60 hover:text-paper"
            >
              →
            </button>
          </div>
          <div data-rail-chakra className="hidden shrink-0 text-gold-bright/80 lg:block">
            <Chakra className="size-24" strokeWidth={1} />
          </div>
        </div>
      </div>

      <div
        ref={track}
        className="relative flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-6 sm:px-6 lg:snap-none lg:overflow-visible lg:px-10 [scrollbar-width:none]"
      >
        {stages.map((s) => (
          <article
            key={s.stage_no}
            data-rail-card
            className="group relative flex w-[82vw] shrink-0 snap-start flex-col overflow-hidden rounded-[22px] border border-chamber-line bg-chamber-2 sm:w-[48vw] md:w-[38vw] lg:w-[30vw] xl:w-[26vw]"
          >
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image src={s.image} alt={s.alt} fill sizes="(min-width:1024px) 30vw, 82vw" className="object-cover transition-transform duration-700 group-hover:scale-108" />
              <div className="absolute inset-0 bg-gradient-to-t from-chamber-2 via-chamber-2/15 to-transparent" />
              <span className="serif absolute top-3 left-4 text-[56px] leading-none font-[300] text-paper/90 tabular">
                {String(s.stage_no).padStart(2, "0")}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <span className="eyebrow text-gold-bright">{s.week_label}</span>
              <h3 className="serif mt-2 text-[26px] leading-tight">{s.title}</h3>
              <p className="mt-3 text-[14px] leading-relaxed text-paper/70">{s.description}</p>
            </div>
          </article>
        ))}
        <Link
          href="/journey"
          className="flex w-[64vw] shrink-0 snap-start flex-col items-start justify-end rounded-[22px] border border-gold-bright/40 p-8 transition-colors hover:bg-gold-bright hover:text-ink sm:w-[38vw] lg:w-[22vw]"
        >
          <span className="eyebrow mb-3 opacity-70">Week by week</span>
          <span className="display text-[38px] leading-tight">
            See the full <em>journey</em> →
          </span>
        </Link>
      </div>

      <div className="relative mx-auto mt-8 hidden w-full max-w-[1440px] px-10 lg:block">
        <div className="h-px w-full bg-paper/15">
          <div data-rail-progress className="h-px origin-left bg-gold-bright" />
        </div>
      </div>
    </section>
  );
}
