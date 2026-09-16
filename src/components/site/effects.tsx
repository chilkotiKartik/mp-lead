"use client";

import { Fragment, useRef } from "react";
import { Chakra } from "./brand";
import { getGsap, MOTION_OK, useIsoLayoutEffect } from "./gsap";

/**
 * The 24-spoke chakra, turned by scroll progress through its section (one
 * full turn by default). Static under reduced motion.
 */
export function ScrollChakra({ className = "", turns = 1 }: { className?: string; turns?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const gsap = getGsap();
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const trigger = el.closest("section") ?? el.parentElement ?? el;
      gsap.fromTo(
        el,
        { rotation: 0 },
        {
          rotation: 360 * turns,
          ease: "none",
          scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: 0.5 },
        },
      );
    });
    return () => mm.revert();
  }, [turns]);
  return (
    <div ref={ref} aria-hidden className={`pointer-events-none will-change-transform ${className}`}>
      <Chakra className="size-full" strokeWidth={0.9} />
    </div>
  );
}

export type ScrubPart = { text: string; accent?: boolean };

/**
 * An editorial statement whose words brighten one by one as it scrolls
 * through the viewport. Server HTML (and reduced motion) shows it at full
 * strength.
 */
export function ScrubText({
  parts,
  className = "",
  as: Tag = "p",
  dim = 0.16,
}: {
  parts: ScrubPart[];
  className?: string;
  as?: "p" | "h2" | "h3";
  dim?: number;
}) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const gsap = getGsap();
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const words = el.querySelectorAll("[data-w]");
      gsap.fromTo(
        words,
        { opacity: dim },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 52%", scrub: true },
        },
      );
    });
    return () => mm.revert();
  }, [dim]);

  return (
    <Tag ref={ref} className={className}>
      {parts.map((p, pi) => {
        const words = p.text.split(/\s+/).filter(Boolean);
        return (
          <Fragment key={pi}>
            {words.map((w, wi) => (
              <Fragment key={wi}>
                <span data-w className={p.accent ? "text-gold italic" : undefined}>
                  {w}
                </span>{" "}
              </Fragment>
            ))}
          </Fragment>
        );
      })}
    </Tag>
  );
}
