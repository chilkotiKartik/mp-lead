"use client";

import { useRef, type ReactNode } from "react";
import { ArrowUp } from "lucide-react";
import { usePathname } from "next/navigation";
import { getGsap, MOTION_OK, useIsoLayoutEffect } from "./gsap";
import { scrollToTop } from "./lenis-store";

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={scrollToTop}
      className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-paper/10 px-4 py-2 text-[12.5px] font-semibold text-paper transition-colors hover:bg-paper hover:text-ink"
    >
      Back to top
      <ArrowUp className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
    </button>
  );
}

/** The oversized wordmark rises out of its mask as the page bottoms out. */
export function FooterMark({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const gsap = getGsap();
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const inner = ref.current?.firstElementChild;
      if (!inner) return;
      gsap.fromTo(
        inner,
        { yPercent: 70 },
        {
          yPercent: 0,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom bottom", scrub: 0.6 },
        },
      );
    });
    return () => mm.revert();
  }, []);
  return (
    <div ref={ref} className="overflow-hidden pt-6">
      {children}
    </div>
  );
}

/** Hides the footer's closing CTA on pages that already end with one. */
export function HideOnPaths({ paths, children }: { paths: string[]; children: ReactNode }) {
  const pathname = usePathname();
  if (paths.includes(pathname)) return null;
  return <>{children}</>;
}
