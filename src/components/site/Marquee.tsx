import { Fragment, type ReactNode } from "react";
import { Chakra } from "./brand";

/**
 * Oversized editorial marquee. Two identical halves scroll by 50% for a
 * seamless loop; the second half is hidden from assistive tech. Pauses on
 * hover, and wraps into a static line under reduced motion.
 */
export function BigMarquee({
  items,
  duration = 40,
  reverse = false,
  className = "",
  itemClassName = "",
  separator,
  label,
}: {
  items: ReactNode[];
  duration?: number;
  reverse?: boolean;
  className?: string;
  itemClassName?: string;
  separator?: ReactNode;
  label?: string;
}) {
  const sep = separator ?? (
    <span className="inline-flex items-center justify-center px-[0.4em] text-gold-bright opacity-85 select-none" aria-hidden="true">
      <Chakra spokes={16} strokeWidth={1.6} className="size-[0.45em] shrink-0" />
    </span>
  );

  // Repeat items so each half reliably spans past the screen width on any monitor size
  const fullList = items.length <= 6 ? [...items, ...items, ...items] : items;

  const half = (hidden: boolean) => (
    <div className="flex shrink-0 items-center whitespace-nowrap" aria-hidden={hidden || undefined}>
      {fullList.map((it, i) => (
        <Fragment key={i}>
          <span className={`inline-block shrink-0 whitespace-nowrap ${itemClassName}`}>{it}</span>
          <span aria-hidden="true" className="inline-flex shrink-0 items-center">
            {sep}
          </span>
        </Fragment>
      ))}
    </div>
  );

  return (
    <div className={`mp-marquee-wrap overflow-hidden ${className}`} role={label ? "region" : undefined} aria-label={label}>
      <div className="mp-marquee" style={{ ["--dur" as string]: `${duration}s`, animationDirection: reverse ? "reverse" : undefined }}>
        {half(false)}
        {half(true)}
      </div>
    </div>
  );
}
