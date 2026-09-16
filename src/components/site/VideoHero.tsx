"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { getGsap, MOTION_OK, useIsoLayoutEffect } from "./gsap";
import { ButtonLink, RiseLines } from "./ui";
import { Chakra } from "./brand";

/** What is on screen in the 33-second loop (by timestamp). */
const CHAPTERS = [
  { from: 0, label: "National Emblem", hindi: "राष्ट्रीय प्रतीक" },
  { from: 2.2, label: "Parliament House, New Delhi", hindi: "संसद भवन" },
  { from: 5, label: "Lok Sabha chamber", hindi: "लोक सभा" },
  { from: 19.6, label: "Rajya Sabha chamber", hindi: "राज्य सभा" },
] as const;

function chapterAt(t: number) {
  let idx = 0;
  CHAPTERS.forEach((c, i) => {
    if (t >= c.from) idx = i;
  });
  return idx;
}

export function VideoHero({
  eyebrow,
  lines,
  subtitle,
  primary,
  secondary,
  meta,
}: {
  eyebrow: string;
  lines: string[];
  subtitle: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  meta?: string | null;
}) {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [chapter, setChapter] = useState(0);
  const userPaused = useRef(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    
    // Ensure video is muted to permit browser autoplay policies
    v.muted = true;
    v.defaultMuted = true;
    
    const tryPlay = () => {
      if (userPaused.current) return;
      const promise = v.play();
      if (promise !== undefined) {
        promise
          .then(() => setPlaying(true))
          .catch(() => setPlaying(false));
      }
    };

    tryPlay();

    const io = new IntersectionObserver(([entry]) => {
      if (userPaused.current) return;
      if (entry.isIntersecting) {
        tryPlay();
      } else {
        v.pause();
      }
    });
    io.observe(v);

    let raf = 0;
    const loop = () => {
      const d = v.duration || 33.9;
      const p = v.currentTime / d;
      if (ring.current) ring.current.style.strokeDashoffset = String(100 - p * 100);
      const c = chapterAt(v.currentTime);
      setChapter((prev) => (prev === c ? prev : c));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  // Scroll-away: the film pushes in while the copy lifts and fades.
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const gsap = getGsap();
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const st = { trigger: el, start: "top top", end: "bottom top", scrub: true };
      gsap.to("[data-hero-media]", { scale: 1.12, yPercent: 8, ease: "none", scrollTrigger: st });
      gsap.to("[data-hero-copy]", { yPercent: -18, autoAlpha: 0.1, ease: "none", scrollTrigger: st });
    });
    return () => mm.revert();
  }, []);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      v.play().then(
        () => setPlaying(true),
        () => setPlaying(false),
      );
    } else {
      userPaused.current = true;
      v.pause();
      setPlaying(false);
    }
  };

  const current = CHAPTERS[chapter];

  return (
    <section ref={root} aria-labelledby="hero-title" className="relative isolate flex min-h-[640px] h-[100svh] flex-col overflow-hidden bg-chamber text-paper">
      <div data-hero-media className="absolute inset-0 -z-10 origin-center">
        <div className="mp-scale-in absolute inset-0">
          <Image
            src="/media/parliament-poster.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <video
            ref={video}
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700 opacity-100"
            src="/media/parliament-loop.mp4"
            poster="/media/parliament-poster.jpg"
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            aria-hidden
            tabIndex={-1}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
        </div>
      </div>
      {/* Cinematic grade */}
      <div aria-hidden className="mp-video-grade absolute inset-0 -z-10" />
      <div aria-hidden className="mp-vignette absolute inset-0 -z-10" />
      <div aria-hidden className="mp-hairline-grid mp-fade absolute inset-0 -z-10 opacity-60" style={{ ["--d" as string]: "0.6s" }} />

      <div data-hero-copy className="relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end px-4 pt-28 pb-24 sm:px-6 md:pb-28 lg:px-10">
        <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
          <div className="max-w-[1000px]">
            <p className="mp-fade-up eyebrow mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-gold-bright" style={{ ["--d" as string]: "0.2s" }}>
              <span className="mp-live size-2 rounded-full bg-gold-bright" aria-hidden />
              <span>{eyebrow}</span>
              {meta ? <span className="font-semibold text-paper/55 normal-case tracking-normal text-[12.5px]">· {meta}</span> : null}
            </p>
            <h1 id="hero-title" className="display mp-text-shadow text-[clamp(46px,8.2vw,132px)] [&_em]:text-gold-bright">
              <RiseLines lines={lines} />
            </h1>
            <p className="mp-fade-up mt-7 max-w-xl text-[clamp(16px,1.35vw,19px)] leading-relaxed text-paper/75" style={{ ["--d" as string]: "0.85s" }}>
              {subtitle}
            </p>
            <div className="mp-fade-up mt-9 flex flex-wrap gap-3" style={{ ["--d" as string]: "1s" }}>
              <ButtonLink href={primary.href} variant="gold" size="lg">
                {primary.label}
              </ButtonLink>
              <ButtonLink href={secondary.href} variant="ghost-dark" size="lg" icon={false}>
                {secondary.label}
              </ButtonLink>
            </div>
          </div>

          <div className="mp-fade hidden w-[300px] flex-col items-end gap-4 text-right lg:flex" style={{ ["--d" as string]: "1.2s" }}>
            <div className="mp-spin-slow text-gold-bright/90">
              <Chakra className="size-24" strokeWidth={1.1} />
            </div>
            <span className="serif text-[46px] leading-none font-[480] tracking-[-0.02em] text-paper">MP LEAD</span>
            <span className="eyebrow leading-relaxed text-paper/60">Legislative Exposure &amp; Administrative Development Fellowship</span>
          </div>
        </div>
      </div>

      {/* Bottom rail: chapter, scroll cue, pause control */}
      <div className="relative mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-4 pb-6 sm:px-6 lg:px-10">
        <div className="mp-draw absolute inset-x-4 top-0 h-px bg-paper/15 sm:inset-x-6 lg:inset-x-10" style={{ ["--d" as string]: "1s" }} aria-hidden />
        <p className="mt-5 flex min-w-0 items-center gap-2.5 text-[12px] text-paper/60" aria-live="off">
          <span className="mono text-gold-bright/80">{String(chapter + 1).padStart(2, "0")}/{String(CHAPTERS.length).padStart(2, "0")}</span>
          <span key={current.label} className="mp-fade-up truncate">
            {current.label} <span className="hindi text-paper/80">· {current.hindi}</span>
          </span>
        </p>

        <div aria-hidden className="absolute left-1/2 mt-5 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex">
          <span className="eyebrow text-[9.5px] text-paper/45">Scroll</span>
          <span className="mp-cue relative block h-9 w-px overflow-hidden bg-paper/15" />
        </div>

        <button
          type="button"
          onClick={toggle}
          aria-pressed={!playing}
          aria-label={playing ? "Pause background video" : "Play background video"}
          className="group mt-5 flex shrink-0 cursor-pointer items-center gap-2.5 rounded-full py-1 pr-1 pl-3 text-[12px] font-semibold text-paper/70 transition-colors hover:text-paper"
        >
          <span className="hidden sm:inline">{playing ? "Pause film" : "Play film"}</span>
          <span className="relative flex size-10 items-center justify-center rounded-full bg-paper/10 backdrop-blur transition-colors group-hover:bg-paper/20">
            <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" aria-hidden>
              <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="1.5" />
              <circle
                ref={ring}
                cx="20"
                cy="20"
                r="18.5"
                fill="none"
                stroke="var(--gold-bright)"
                strokeWidth="1.5"
                pathLength={100}
                strokeDasharray="100"
                strokeDashoffset="100"
              />
            </svg>
            {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5 translate-x-px" />}
          </span>
        </button>
      </div>
    </section>
  );
}
