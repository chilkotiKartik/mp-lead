"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { getGsap, ScrollTrigger } from "./gsap";
import { getLenis, setLenis } from "./lenis-store";

/**
 * Lenis smooth scrolling for the public site, driven by GSAP's ticker so that
 * ScrollTrigger pins and scrubs stay perfectly in sync with the smoothed
 * scroll position. Disabled entirely when the visitor prefers reduced motion;
 * touch scrolling stays native (Lenis only smooths wheel input by default).
 */
export function SmoothScroll() {
  const pathname = usePathname();
  const lastPath = useRef(pathname);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gsap = getGsap();
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true, anchors: true });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // New page: jump to the top (unless following an anchor) and let triggers
  // measure the new layout once images and fonts have settled.
  useEffect(() => {
    if (lastPath.current !== pathname) {
      lastPath.current = pathname;
      if (!window.location.hash) getLenis()?.scrollTo(0, { immediate: true, force: true });
    }
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("load", onLoad);
    };
  }, [pathname]);

  return null;
}
