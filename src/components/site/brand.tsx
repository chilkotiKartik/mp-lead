import type { SVGProps } from "react";

/**
 * The 24-spoke chakra mark. Drawn in code so it scales cleanly and can take
 * the current text colour. Spokes alternate with small rim studs, echoing the
 * wheel on the Parliament chamber walls.
 */
export function Chakra({ spokes = 24, strokeWidth = 1.4, ...props }: Omit<SVGProps<SVGSVGElement>, "strokeWidth"> & { spokes?: number; strokeWidth?: number }) {
  const items = Array.from({ length: spokes }, (_, i) => (i * 360) / spokes);
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden focusable="false" {...props}>
      <circle cx="24" cy="24" r="21.5" stroke="currentColor" strokeWidth={strokeWidth * 1.5} />
      <circle cx="24" cy="24" r="3.2" fill="currentColor" />
      <g stroke="currentColor" strokeWidth={strokeWidth * 0.62} strokeLinecap="round">
        {items.map((deg) => (
          <line key={deg} x1="24" y1="20.4" x2="24" y2="3.6" transform={`rotate(${deg} 24 24)`} />
        ))}
      </g>
      <g fill="currentColor">
        {items.map((deg) => (
          <circle key={deg} cx="24" cy="4.4" r="0.9" transform={`rotate(${deg + 360 / spokes / 2} 24 24)`} />
        ))}
      </g>
    </svg>
  );
}

/** Chakra + wordmark lock-up used in the header and footer. */
export function Wordmark({ className = "", sub = true }: { className?: string; sub?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Chakra className="size-8 shrink-0 text-gold-bright" />
      <span className="flex flex-col leading-none">
        <span className="serif text-[21px] font-[520] tracking-[-0.01em]">MP LEAD</span>
        {sub ? (
          <span className="mt-1 text-[9.5px] font-semibold tracking-[0.22em] uppercase opacity-60">Fellowship</span>
        ) : null}
      </span>
    </span>
  );
}
