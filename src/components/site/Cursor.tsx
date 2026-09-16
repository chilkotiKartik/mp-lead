"use client";

import { useEffect, useRef, useState } from "react";
import { getGsap } from "./gsap";

const QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const INTERACTIVE = "a, button, [role='button'], summary, label[for], [data-cursor]";
const TEXT_INPUT = "input, textarea, select, [contenteditable='true']";

/**
 * Desktop-only cursor: a gold dot with a trailing ring that swells over
 * interactive elements and can show a short label (`data-cursor="View"`).
 * Never mounted on touch devices or when the visitor prefers reduced motion.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!enabled || !dot.current || !ring.current) return;
    const gsap = getGsap();
    const root = document.documentElement;
    root.classList.add("mp-cursor-on");
    const d = dot.current;
    const r = ring.current;
    gsap.set([d, r], { xPercent: -50, yPercent: -50, autoAlpha: 0 });
    const dx = gsap.quickTo(d, "x", { duration: 0.08, ease: "power3" });
    const dy = gsap.quickTo(d, "y", { duration: 0.08, ease: "power3" });
    const rx = gsap.quickTo(r, "x", { duration: 0.45, ease: "power3" });
    const ry = gsap.quickTo(r, "y", { duration: 0.45, ease: "power3" });
    let visible = false;
    let mode = "";

    const setMode = (next: string, text: string) => {
      if (next === mode && (label.current?.textContent ?? "") === text) return;
      mode = next;
      if (label.current) label.current.textContent = text;
      const big = next === "label";
      const hover = next === "hover";
      const hidden = next === "text";
      gsap.to(r, {
        width: big ? 92 : hover ? 56 : 34,
        height: big ? 92 : hover ? 56 : 34,
        backgroundColor: big ? "rgba(217,168,74,0.95)" : "rgba(217,168,74,0)",
        borderColor: hover ? "rgba(217,168,74,0.9)" : "rgba(217,168,74,0.55)",
        autoAlpha: hidden ? 0 : 1,
        duration: 0.35,
        ease: "power3.out",
      });
      gsap.to(d, { scale: big || hover ? 0 : 1, autoAlpha: hidden ? 0 : 1, duration: 0.25 });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!visible) {
        visible = true;
        gsap.set([d, r], { x: e.clientX, y: e.clientY });
        gsap.to([d, r], { autoAlpha: 1, duration: 0.3 });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      if (t.closest(TEXT_INPUT)) return setMode("text", "");
      const withLabel = t.closest<HTMLElement>("[data-cursor]");
      if (withLabel?.dataset.cursor) return setMode("label", withLabel.dataset.cursor);
      if (t.closest(INTERACTIVE)) return setMode("hover", "");
      setMode("", "");
    };
    const onLeave = () => {
      visible = false;
      gsap.to([d, r], { autoAlpha: 0, duration: 0.2 });
    };
    const onDown = () => gsap.to(r, { scale: 0.82, duration: 0.15 });
    const onUp = () => gsap.to(r, { scale: 1, duration: 0.3, ease: "back.out(3)" });

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      root.classList.remove("mp-cursor-on");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      gsap.killTweensOf([d, r]);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[80]">
      <div
        ref={ring}
        className="fixed top-0 left-0 flex size-[34px] items-center justify-center rounded-full border border-gold-bright/55 mix-blend-normal"
      >
        <span ref={label} className="text-[11px] font-bold tracking-[0.08em] text-ink uppercase" />
      </div>
      <div ref={dot} className="fixed top-0 left-0 size-1.5 rounded-full bg-gold-bright" />
    </div>
  );
}
