"use client";

import { useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { getGsap, MOTION_OK, useIsoLayoutEffect } from "./gsap";

/**
 * Scroll reveal. Content is fully visible in the server HTML; once JS runs
 * (and only if the visitor allows motion) it is lifted into place as it
 * enters the viewport. With `stagger`, direct children animate in sequence.
 */
export function Reveal({
  children,
  className,
  as,
  y = 36,
  delay = 0,
  stagger,
  start = "top 88%",
  style,
  id,
}: {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  y?: number;
  delay?: number;
  stagger?: number;
  start?: string;
  style?: CSSProperties;
  id?: string;
}) {
  const Tag = (as ?? "div") as ElementType;
  const ref = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const gsap = getGsap();
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const targets = stagger ? Array.from(el.children) : el;
      gsap.from(targets, {
        y,
        autoAlpha: 0,
        duration: 1.1,
        delay,
        ease: "expo.out",
        stagger: stagger ?? 0,
        clearProps: "transform,opacity,visibility",
        scrollTrigger: { trigger: el, start, once: true },
      });
    });
    return () => mm.revert();
  }, [y, delay, stagger, start]);
  return (
    <Tag ref={ref} className={className} style={style} id={id}>
      {children}
    </Tag>
  );
}

/** Animated number. Server HTML shows the final figure. */
export function Counter({
  value,
  suffix = "",
  prefix = "",
  className,
  duration = 2,
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = (n: number) => `${prefix}${Math.round(n).toLocaleString("en-IN")}${suffix}`;
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const gsap = getGsap();
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const state = { n: 0 };
      el.textContent = fmt(0);
      gsap.to(state, {
        n: value,
        duration,
        ease: "power3.out",
        onUpdate: () => {
          el.textContent = fmt(state.n);
        },
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
      return () => {
        el.textContent = fmt(value);
      };
    });
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fmt is derived from the listed props
  }, [value, suffix, prefix, duration]);
  return (
    <span className={className}>
      <span ref={ref} aria-hidden>
        {fmt(value)}
      </span>
      <span className="sr-only">{fmt(value)}</span>
    </span>
  );
}

/** Scroll-linked drift for imagery inside an overflow-hidden frame. */
export function Parallax({
  children,
  className,
  amount = 12,
  scale = 1.18,
}: {
  children: ReactNode;
  className?: string;
  amount?: number;
  scale?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const gsap = getGsap();
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.fromTo(
        el,
        { yPercent: -amount / 2, scale },
        {
          yPercent: amount / 2,
          scale,
          ease: "none",
          scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    });
    return () => mm.revert();
  }, [amount, scale]);
  return (
    <div ref={ref} className={`absolute inset-0 will-change-transform ${className ?? ""}`}>
      {children}
    </div>
  );
}

/** Horizontal rule that draws itself on scroll. */
export function DrawLine({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const gsap = getGsap();
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from(el, {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.4,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    });
    return () => mm.revert();
  }, []);
  return <div ref={ref} aria-hidden className={`h-px w-full ${className}`} />;
}
