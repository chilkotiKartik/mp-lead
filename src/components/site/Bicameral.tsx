"use client";

import Image from "next/image";
import { useRef } from "react";
import { Chakra } from "./brand";
import { getGsap, MOTION_OK, useIsoLayoutEffect } from "./gsap";

export type House = {
  key: "lok" | "rajya";
  english: string;
  hindi: string;
  role: string;
  title: string;
  body: string;
  points: string[];
  image: string;
  imageAlt: string;
  inset: string;
  insetAlt: string;
  insetCaption: string;
  medallion: string;
};

const TONE = {
  lok: {
    ground: "bg-lok",
    multiply: "bg-lok/70",
    fade: "from-[#051c14] via-[#051c14]/80 lg:bg-linear-to-r",
    accent: "text-[#9fd8bf]",
    rule: "bg-[#9fd8bf]",
  },
  rajya: {
    ground: "bg-rajya",
    multiply: "bg-rajya/70",
    fade: "from-[#1e0806] via-[#1e0806]/80 lg:bg-linear-to-l",
    accent: "text-[#f3b7a8]",
    rule: "bg-[#f3b7a8]",
  },
} as const;

function Layer({ house, index }: { house: House; index: number }) {
  const t = TONE[house.key];
  const right = house.key === "rajya";
  return (
    <div
      className={`mp-bi-layer mp-bi-${house.key} relative isolate flex min-h-[100svh] overflow-hidden ${t.ground} text-paper`}
      aria-labelledby={`house-${house.key}`}
      role="group"
    >
      <Image
        src={house.image}
        alt={house.imageAlt}
        fill
        sizes="100vw"
        className="-z-30 object-cover"
      />
      <div aria-hidden className={`absolute inset-0 -z-20 ${t.multiply} mix-blend-multiply`} />
      <div aria-hidden className={`absolute inset-0 -z-10 bg-linear-to-t ${t.fade} to-transparent`} />
      <div aria-hidden className="mp-hairline-grid absolute inset-0 -z-10 opacity-40" />

      <div className="mx-auto flex w-full max-w-[1440px] items-end px-4 pt-28 pb-16 sm:px-6 lg:items-center lg:px-10 lg:py-24">
        <div className={`w-full lg:max-w-[min(580px,40vw)] ${right ? "lg:ml-auto" : ""}`}>
          <div className="mb-6 flex items-center gap-4">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-full ring-1 ring-paper/30">
              <Image src={house.medallion} alt="" fill sizes="56px" className="scale-[1.3] object-cover" />
            </span>
            <p className="eyebrow leading-relaxed text-paper/75">
              <span className="mono mr-2 text-paper/50">0{index + 1}</span>
              {house.english} · {house.role}
            </p>
          </div>
          <p lang="hi" className={`hindi text-[clamp(64px,10vw,156px)] leading-[1.02] ${t.accent}`}>
            {house.hindi}
          </p>
          <h3 id={`house-${house.key}`} className="display mt-3 text-[clamp(34px,4.2vw,62px)]">
            {house.title}
          </h3>
          <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-paper/80">{house.body}</p>
          <ul className="mt-7 grid gap-2.5">
            {house.points.map((p, i) => (
              <li key={p} className="flex items-baseline gap-3 border-t border-paper/15 pt-2.5 text-[14.5px] text-paper/85">
                <span className="mono shrink-0 text-[11px] text-paper/45">{String(i + 1).padStart(2, "0")}</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Inset still from the film, on the image side (large screens) */}
      <figure
        className={`absolute bottom-10 hidden w-[min(300px,22vw)] xl:block ${right ? "left-10" : "right-10"}`}
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] ring-1 ring-paper/20">
          <Image src={house.inset} alt={house.insetAlt} fill sizes="300px" className="object-cover" />
        </div>
        <figcaption className="mt-2.5 flex items-center gap-2 text-[11.5px] text-paper/65">
          <span aria-hidden className={`h-px w-5 ${t.rule}`} />
          {house.insetCaption}
        </figcaption>
      </figure>
    </div>
  );
}

/**
 * "Two houses, one fellowship": Lok Sabha (green) and Rajya Sabha (red).
 * On large screens with motion allowed, the section pins and a vertical
 * wipe travels across — Lok Sabha, then both houses side by side, then Rajya
 * Sabha. Elsewhere the two houses simply stack.
 */
export function Bicameral({ houses }: { houses: [House, House] }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const wheel = useRef<HTMLSpanElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    const st = stage.current;
    if (!el || !st) return;
    const gsap = getGsap();
    const mm = gsap.matchMedia();
    mm.add(`${MOTION_OK} and (min-width: 1024px) and (min-height: 640px)`, () => {
      el.dataset.wipe = "true";
      gsap.set(el, { "--split": 100 });
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: { trigger: st, start: "top top", end: "+=220%", pin: true, scrub: 0.7, anticipatePin: 1 },
      });
      tl.to({}, { duration: 0.35 })
        .to(el, { "--split": 50, duration: 1 })
        .to(wheel.current, { rotation: 180, duration: 1, ease: "none" }, "<")
        .to({}, { duration: 0.6 })
        .to(el, { "--split": 0, duration: 1 })
        .to(wheel.current, { rotation: 360, duration: 1, ease: "none" }, "<")
        .to({}, { duration: 0.35 });
      return () => {
        delete el.dataset.wipe;
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="mp-bi relative">
      <div ref={stage} className="mp-bi-stage">
        <Layer house={houses[0]} index={0} />
        <Layer house={houses[1]} index={1} />
        <div
          aria-hidden
          className="mp-bi-divider pointer-events-none absolute inset-y-0 z-10 w-px -translate-x-1/2 flex-col items-center justify-center bg-paper/60"
        >
          <span ref={wheel} className="flex size-16 items-center justify-center rounded-full bg-paper text-ink shadow-2xl">
            <Chakra className="size-11 text-gold" />
          </span>
        </div>
      </div>
    </div>
  );
}
