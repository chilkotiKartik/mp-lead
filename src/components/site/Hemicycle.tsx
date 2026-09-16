"use client";

import { useMemo, useRef } from "react";
import { getGsap, MOTION_OK, useIsoLayoutEffect } from "./gsap";

type Seat = { x: number; y: number; r: number; angle: number; row: number };

const W = 1000;
const CX = 500;
const CY = 520;
const INNER = 190;
const OUTER = 470;

/**
 * Lays out `n` seats on concentric half-rings, the way parliament seating
 * diagrams are drawn: each row gets seats in proportion to its radius, and
 * seats are ordered left to right by angle so groups form clean wedges.
 */
export function layoutSeats(n: number): Seat[] {
  const rows = n <= 24 ? 3 : n <= 48 ? 4 : n <= 90 ? 6 : n <= 160 ? 8 : 10;
  const radii = Array.from({ length: rows }, (_, i) => INNER + (i * (OUTER - INNER)) / (rows - 1));
  const total = radii.reduce((a, b) => a + b, 0);
  const counts = radii.map((r) => Math.max(1, Math.round((n * r) / total)));
  // Fix rounding so the counts add up exactly (adjust outer rows first).
  let diff = n - counts.reduce((a, b) => a + b, 0);
  for (let i = rows - 1; diff !== 0; i = (i - 1 + rows) % rows) {
    if (diff > 0) {
      counts[i]++;
      diff--;
    } else if (counts[i] > 1) {
      counts[i]--;
      diff++;
    }
  }
  const gap = (OUTER - INNER) / (rows - 1);
  const seats: Seat[] = [];
  radii.forEach((radius, row) => {
    const c = counts[row];
    const arcSpacing = c > 1 ? (radius * Math.PI) / (c - 1) : radius;
    const r = Math.min(gap * 0.36, arcSpacing * 0.4);
    for (let j = 0; j < c; j++) {
      const angle = c === 1 ? Math.PI / 2 : Math.PI - (j * Math.PI) / (c - 1);
      seats.push({ x: Math.round((CX + radius * Math.cos(angle)) * 100) / 100, y: Math.round((CY - radius * Math.sin(angle)) * 100) / 100, r, angle, row });
    }
  });
  return seats.sort((a, b) => b.angle - a.angle || a.row - b.row);
}

/**
 * The signature graphic: a parliament hemicycle whose seats are the cohort.
 * Seats fill one by one as the section scrolls through; the highlighted wedge
 * shows the published share of women fellows. Fully drawn without JS.
 */
export function Hemicycle({
  seats: n,
  highlight,
  label,
}: {
  seats: number;
  /** Number of seats (from the left) drawn in the highlight colour. */
  highlight: number;
  label: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const count = useRef<SVGTSpanElement>(null);
  const seats = useMemo(() => layoutSeats(n), [n]);

  useIsoLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const counter = count.current;
    const gsap = getGsap();
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const dots = el.querySelectorAll<SVGCircleElement>("[data-seat]");
      const guides = el.querySelectorAll<SVGPathElement>("[data-guide]");
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 62%", scrub: 0.8 },
        onUpdate: () => {
          if (counter) counter.textContent = String(Math.round(tl.progress() * n));
        },
        onComplete: () => {
          if (counter) counter.textContent = String(n);
        },
      });
      tl.fromTo(guides, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.3, stagger: 0.05 }, 0);
      tl.fromTo(
        dots,
        { scale: 0, autoAlpha: 0, transformOrigin: "50% 50%" },
        { scale: 1, autoAlpha: 1, duration: 0.12, stagger: 0.88 / n, ease: "back.out(2.4)" },
        0.08,
      );
      return () => {
        if (counter) counter.textContent = String(n);
      };
    });
    return () => mm.revert();
  }, [n]);

  const rows = Math.max(...seats.map((s) => s.row)) + 1;
  const radii = Array.from({ length: rows }, (_, i) => INNER + (i * (OUTER - INNER)) / (rows - 1));

  return (
    <div ref={wrap} className="relative">
      <svg viewBox={`0 0 ${W} 560`} className="block h-auto w-full overflow-visible" role="img" aria-label={label}>
        {/* Row guides */}
        <g fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1">
          {[INNER - 60, ...radii.map((r) => r + (OUTER - INNER) / (rows - 1) / 2)].map((r) => (
            <path
              key={r}
              data-guide
              pathLength={1}
              strokeDasharray="1"
              d={`M ${CX - r} ${CY} A ${r} ${r} 0 0 1 ${CX + r} ${CY}`}
            />
          ))}
        </g>
        {/* Aisles */}
        <g stroke="currentColor" strokeOpacity="0.1" strokeWidth="1">
          {[Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.75].map((a) => (
            <line
              key={a}
              x1={(CX + (INNER - 50) * Math.cos(a)).toFixed(2)}
              y1={(CY - (INNER - 50) * Math.sin(a)).toFixed(2)}
              x2={(CX + (OUTER + 40) * Math.cos(a)).toFixed(2)}
              y2={(CY - (OUTER + 40) * Math.sin(a)).toFixed(2)}
            />
          ))}
        </g>
        {/* Empty seats (always visible) */}
        <g fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.2">
          {seats.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} />
          ))}
        </g>
        {/* Filled seats */}
        <g>
          {seats.map((s, i) => (
            <circle
              key={i}
              data-seat
              cx={s.x}
              cy={s.y}
              r={s.r * 0.78}
              fill={i < highlight ? "var(--gold-bright)" : "var(--paper)"}
              fillOpacity={i < highlight ? 1 : 0.88}
            />
          ))}
        </g>
        {/* Rostrum */}
        <g transform={`translate(${CX} ${CY})`}>
          <rect x="-54" y="-20" width="108" height="20" rx="3" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeOpacity="0.25" />
          <text y="-62" textAnchor="middle" className="serif" fill="currentColor" style={{ fontSize: 96, letterSpacing: "-0.03em" }}>
            <tspan ref={count}>{n}</tspan>
          </text>
          <text y="-34" textAnchor="middle" fill="currentColor" fillOpacity="0.55" style={{ fontSize: 13, letterSpacing: "0.24em", fontWeight: 700 }}>
            SEATS FILLED
          </text>
        </g>
      </svg>
    </div>
  );
}
