import { cn } from "@/lib/utils";

/**
 * Circular verification seal: a 24-spoke wheel (after the Ashoka Chakra) inside
 * a lettered ring. `state` switches the palette for verified / revoked results.
 */
export function Seal({ state = "verified", className }: { state?: "verified" | "revoked" | "neutral"; className?: string }) {
  const ring = state === "verified" ? "#b8872f" : state === "revoked" ? "#9b2c25" : "#858b92";
  const fill = state === "verified" ? "#f5ecd9" : state === "revoked" ? "#f6e6e3" : "#efece4";
  const label = state === "verified" ? "VERIFIED CREDENTIAL · MP LEAD FELLOWSHIP · " : state === "revoked" ? "CREDENTIAL REVOKED · MP LEAD FELLOWSHIP · " : "MP LEAD FELLOWSHIP · CREDENTIAL CHECK · ";
  const spokes = Array.from({ length: 24 }, (_, i) => (i * 360) / 24);
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={cn("size-40", className)}>
      <defs>
        <path id={`seal-arc-${state}`} d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
      </defs>
      <circle cx="100" cy="100" r="96" fill={fill} stroke={ring} strokeWidth="2" />
      <circle cx="100" cy="100" r="88" fill="none" stroke={ring} strokeWidth="0.8" strokeDasharray="2 3" />
      <text fill={ring} fontSize="10" fontWeight="700" fontFamily="var(--font-sans)">
        <textPath href={`#seal-arc-${state}`} textLength="462" lengthAdjust="spacing">
          {label}
        </textPath>
      </text>
      <circle cx="100" cy="100" r="62" fill="none" stroke={ring} strokeWidth="1.2" />
      <g stroke={ring} strokeWidth="1.3" strokeLinecap="round">
        {spokes.map((deg) => (
          <line key={deg} x1="100" y1="100" x2="100" y2="48" transform={`rotate(${deg} 100 100)`} />
        ))}
      </g>
      <circle cx="100" cy="100" r="52" fill="none" stroke={ring} strokeWidth="2.4" />
      <circle cx="100" cy="100" r="24" fill={fill} stroke={ring} strokeWidth="1.5" />
      {state === "verified" && <path d="M89 100.5l7.5 7.5 15-16" fill="none" stroke={ring} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />}
      {state === "revoked" && <path d="M91 91l18 18M109 91l-18 18" fill="none" stroke={ring} strokeWidth="4.5" strokeLinecap="round" />}
      {state === "neutral" && <circle cx="100" cy="100" r="5" fill={ring} />}
    </svg>
  );
}
