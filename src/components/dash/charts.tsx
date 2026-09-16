import { cn } from "@/lib/utils";

/**
 * Lightweight SVG/CSS charts for dashboards. Server-renderable.
 * Colours come from the Sansad palette; every chart has a text fallback.
 */

const PALETTE = ["var(--lok)", "var(--gold)", "var(--rajya)", "var(--info)", "var(--sandstone)", "#6b7a72", "#b35d2a", "#4c5a8a"];

export function BarList({
  data,
  max,
  valueSuffix = "",
  color = "var(--lok)",
  className,
}: {
  data: { label: string; value: number; hint?: string }[];
  max?: number;
  valueSuffix?: string;
  color?: string;
  className?: string;
}) {
  const top = max ?? Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className={cn("flex flex-col gap-2.5", className)}>
      {data.map((d) => (
        <li key={d.label} className="grid grid-cols-[minmax(90px,150px)_1fr_auto] items-center gap-3 text-[13px]">
          <span className="truncate font-medium text-ink" title={d.label}>
            {d.label}
          </span>
          <span className="h-2.5 overflow-hidden rounded-full bg-[#efece4]">
            <span className="block h-full rounded-full" style={{ width: `${Math.max(2, (d.value / top) * 100)}%`, background: color }} />
          </span>
          <span className="w-12 text-right font-semibold tabular text-ink">
            {d.value}
            {valueSuffix}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Donut({
  data,
  size = 150,
  thickness = 18,
  centerLabel,
  centerValue,
}: {
  data: { label: string; value: number; color?: string }[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string | number;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={data.map((d) => `${d.label}: ${d.value}`).join(", ")}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#efece4" strokeWidth={thickness} />
        {total > 0 &&
          data.map((d, i) => {
            const len = (d.value / total) * c;
            const el = (
              <circle
                key={d.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={d.color ?? PALETTE[i % PALETTE.length]}
                strokeWidth={thickness}
                strokeDasharray={`${Math.max(0, len - 1.5)} ${c}`}
                strokeDashoffset={-offset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            );
            offset += len;
            return el;
          })}
        {centerValue !== undefined && (
          <text x="50%" y="48%" textAnchor="middle" dominantBaseline="middle" style={{ font: "500 26px var(--font-display)", fill: "var(--ink)" }}>
            {centerValue}
          </text>
        )}
        {centerLabel && (
          <text x="50%" y="64%" textAnchor="middle" style={{ font: "600 10px var(--font-sans)", letterSpacing: "0.08em", fill: "var(--ink-mute)" }}>
            {centerLabel.toUpperCase()}
          </text>
        )}
      </svg>
      <ul className="flex min-w-[140px] flex-col gap-1.5 text-[13px]">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2">
            <span className="size-2.5 rounded-sm" style={{ background: d.color ?? PALETTE[i % PALETTE.length] }} />
            <span className="flex-1 text-ink-soft">{d.label}</span>
            <span className="font-semibold tabular">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Area/line chart for a daily series. */
export function AreaChart({
  data,
  height = 160,
  color = "var(--lok)",
  className,
}: {
  data: { label: string; value: number }[];
  height?: number;
  color?: string;
  className?: string;
}) {
  const W = 600;
  const H = height;
  const pad = { t: 12, r: 8, b: 22, l: 28 };
  const max = Math.max(1, ...data.map((d) => d.value));
  const n = Math.max(1, data.length - 1);
  const x = (i: number) => pad.l + (i / n) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(" ");
  const area = data.length ? `${line} L${x(data.length - 1)},${H - pad.b} L${x(0)},${H - pad.b} Z` : "";
  const ticks = [...new Set([0, Math.round(max / 2), max])];
  const last = data[data.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn("h-auto w-full", className)} role="img" aria-label={data.map((d) => `${d.label}: ${d.value}`).join(", ")}>
      <defs>
        <linearGradient id="area-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#ece8de" />
          <text x={pad.l - 6} y={y(t)} textAnchor="end" dominantBaseline="middle" style={{ font: "500 10px var(--font-sans)", fill: "var(--ink-mute)" }}>
            {t}
          </text>
        </g>
      ))}
      {data.length > 0 && (
        <>
          <path d={area} fill="url(#area-fill)" />
          <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={x(data.length - 1)} cy={y(last!.value)} r="4" fill={color} stroke="#fff" strokeWidth="2" />
          <text x={x(0)} y={H - 6} style={{ font: "500 10px var(--font-sans)", fill: "var(--ink-mute)" }}>
            {data[0]!.label}
          </text>
          <text x={x(data.length - 1)} y={H - 6} textAnchor="end" style={{ font: "500 10px var(--font-sans)", fill: "var(--ink-mute)" }}>
            {last!.label}
          </text>
        </>
      )}
    </svg>
  );
}

/** Horizontal stacked bar with legend (e.g. application funnel by status). */
export function StackedBar({ data }: { data: { label: string; value: number; color?: string }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  return (
    <div>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#efece4]">
        {data.map((d, i) =>
          d.value > 0 ? (
            <span key={d.label} title={`${d.label}: ${d.value}`} style={{ width: `${(d.value / total) * 100}%`, background: d.color ?? PALETTE[i % PALETTE.length] }} />
          ) : null,
        )}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[12.5px]">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ background: d.color ?? PALETTE[i % PALETTE.length] }} />
            <span className="text-ink-soft">{d.label}</span>
            <span className="font-semibold tabular">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Funnel rows: each stage as a bar relative to the first stage. */
export function Funnel({ stages }: { stages: { label: string; value: number }[] }) {
  const first = Math.max(1, stages[0]?.value ?? 1);
  return (
    <ol className="flex flex-col gap-2">
      {stages.map((s, i) => {
        const w = Math.max(3, (s.value / first) * 100);
        return (
          <li key={s.label} className="grid grid-cols-[110px_1fr_48px] items-center gap-3 text-[13px]">
            <span className="font-semibold text-ink">{s.label}</span>
            <span className="h-7 rounded-md bg-[#f3f1eb]">
              <span
                className="flex h-full items-center rounded-md pl-2 text-[11px] font-bold text-white"
                style={{ width: `${w}%`, background: `color-mix(in oklab, var(--lok) ${100 - i * 12}%, var(--gold))` }}
              />
            </span>
            <span className="text-right font-semibold tabular">{s.value}</span>
          </li>
        );
      })}
    </ol>
  );
}
