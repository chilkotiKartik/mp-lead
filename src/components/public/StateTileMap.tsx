import { cn } from "@/lib/utils";

/**
 * Stylised tile-grid map of India's 28 states and 8 union territories.
 * One tile per state/UT, placed roughly where it sits on the map. Tiles in
 * `highlighted` are filled; nothing here implies per-state numbers.
 */
const TILES: [name: string, code: string, col: number, row: number][] = [
  ["Jammu and Kashmir", "JK", 2, 0],
  ["Ladakh", "LA", 3, 0],
  ["Chandigarh", "CH", 1, 1],
  ["Punjab", "PB", 2, 1],
  ["Himachal Pradesh", "HP", 3, 1],
  ["Arunachal Pradesh", "AR", 8, 1],
  ["Rajasthan", "RJ", 1, 2],
  ["Haryana", "HR", 2, 2],
  ["Uttarakhand", "UK", 3, 2],
  ["Sikkim", "SK", 5, 2],
  ["Assam", "AS", 7, 2],
  ["Nagaland", "NL", 8, 2],
  ["Gujarat", "GJ", 0, 3],
  ["Delhi", "DL", 2, 3],
  ["Uttar Pradesh", "UP", 3, 3],
  ["Bihar", "BR", 4, 3],
  ["West Bengal", "WB", 5, 3],
  ["Meghalaya", "ML", 6, 3],
  ["Manipur", "MN", 8, 3],
  ["Dadra and Nagar Haveli and Daman and Diu", "DH", 0, 4],
  ["Madhya Pradesh", "MP", 2, 4],
  ["Chhattisgarh", "CG", 3, 4],
  ["Jharkhand", "JH", 4, 4],
  ["Tripura", "TR", 6, 4],
  ["Mizoram", "MZ", 7, 4],
  ["Maharashtra", "MH", 1, 5],
  ["Telangana", "TG", 2, 5],
  ["Odisha", "OD", 4, 5],
  ["Goa", "GA", 0, 6],
  ["Karnataka", "KA", 1, 6],
  ["Andhra Pradesh", "AP", 2, 6],
  ["Kerala", "KL", 1, 7],
  ["Tamil Nadu", "TN", 2, 7],
  ["Puducherry", "PY", 3, 7],
  ["Lakshadweep", "LD", 0, 8],
  ["Andaman and Nicobar Islands", "AN", 5, 8],
];

const CELL = 58;
const GAP = 6;

const norm = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z]/g, "");

export function StateTileMap({ highlighted, className, title }: { highlighted: string[]; className?: string; title: string }) {
  const set = new Set(highlighted.map(norm));
  const on = TILES.filter(([name]) => set.has(norm(name)));
  const w = 9 * CELL + 8 * GAP;
  const h = 9 * CELL + 8 * GAP;
  return (
    <figure className={cn("w-full", className)}>
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-labelledby="state-map-title state-map-desc" className="h-auto w-full">
        <title id="state-map-title">{title}</title>
        <desc id="state-map-desc">
          {on.length > 0 ? `Highlighted: ${on.map(([n]) => n).join(", ")}.` : "No states highlighted yet."}
        </desc>
        {TILES.map(([name, code, col, row]) => {
          const active = set.has(norm(name));
          const x = col * (CELL + GAP);
          const y = row * (CELL + GAP);
          return (
            <g key={code}>
              <title>{active ? `${name} — represented` : name}</title>
              <rect
                x={x}
                y={y}
                width={CELL}
                height={CELL}
                rx={10}
                className={active ? "fill-gold-bright" : "fill-chamber-2 stroke-chamber-line"}
                strokeWidth={active ? 0 : 1.5}
              />
              <text
                x={x + CELL / 2}
                y={y + CELL / 2 + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                className={cn("font-sans text-[15px] font-bold tracking-wide", active ? "fill-ink" : "fill-paper/45")}
              >
                {code}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
