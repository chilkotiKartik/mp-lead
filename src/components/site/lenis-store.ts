"use client";

import type Lenis from "lenis";

/** The page's Lenis instance (null when smooth scrolling is off). */
let current: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  current = l;
}

export function getLenis() {
  return current;
}

/** Lock or unlock page scrolling (used by the mobile menu). */
export function lockScroll(locked: boolean) {
  const l = current;
  if (l) {
    if (locked) l.stop();
    else l.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
  document.body.style.overflow = locked ? "hidden" : "";
}

export function scrollToTop() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (current && !reduce) current.scrollTo(0, { duration: 1.4 });
  else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
}
