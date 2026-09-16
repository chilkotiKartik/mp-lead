import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";

type Variant = "primary" | "gold" | "ghost-dark" | "ghost-light" | "paper";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-ink text-paper hover:bg-lok",
  gold: "bg-gold-bright text-ink hover:bg-paper",
  paper: "bg-paper text-ink hover:bg-gold-bright",
  "ghost-dark": "border border-paper/25 text-paper hover:border-paper/60 hover:bg-paper/5",
  "ghost-light": "border border-ink/15 text-ink hover:border-ink/40 hover:bg-ink/[0.03]",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  icon = true,
  className = "",
  size = "md",
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  icon?: boolean;
  className?: string;
  size?: "md" | "lg";
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center justify-center gap-2 rounded-full font-bold transition-[background-color,color,border-color] duration-300 ${
        size === "lg" ? "px-7 py-4 text-[15px]" : "px-5.5 py-3 text-[14px]"
      } ${VARIANTS[variant]} ${className}`}
    >
      {children}
      {icon ? (
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      ) : null}
    </Link>
  );
}

export function TextLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={`group inline-flex items-center gap-2 text-[14.5px] font-bold ${className}`}>
      <span className="mp-link">{children}</span>
      <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
    </Link>
  );
}

export function Eyebrow({ children, className = "", tone = "gold" }: { children: ReactNode; className?: string; tone?: "gold" | "lok" | "rajya" | "light" }) {
  const color = { gold: "text-gold", lok: "text-lok", rajya: "text-rajya", light: "text-gold-bright" }[tone];
  const bar = { gold: "bg-gold", lok: "bg-lok", rajya: "bg-rajya", light: "bg-gold-bright" }[tone];
  return (
    <p className={`eyebrow flex items-center gap-3 ${color} ${className}`}>
      <span aria-hidden className={`h-px w-8 ${bar}`} />
      {children}
    </p>
  );
}

/**
 * Headline revealed word by word: every word rises out of its own mask, in
 * reading order. Pure CSS, so it plays before hydration and is disabled by
 * prefers-reduced-motion. The last line is set in italic when `accentLast`.
 */
export function RiseLines({
  lines,
  className = "",
  accentLast = true,
  delay = 0.3,
}: {
  lines: string[];
  className?: string;
  accentLast?: boolean;
  /** Seconds before the first word starts. */
  delay?: number;
}) {
  let n = 0;
  return (
    <span className={className} style={{ ["--base" as string]: `${delay}s` }}>
      {lines.map((line, li) => {
        const accent = accentLast && li === lines.length - 1 && lines.length > 1;
        const words = line.split(/\s+/).filter(Boolean);
        return (
          <span key={li} className="mp-wline">
            {words.map((w, wi) => {
              const i = n++;
              return (
                <span key={wi}>
                  <span className="mp-w">
                    <span style={{ ["--i" as string]: i }}>{accent ? <em>{w}</em> : w}</span>
                  </span>
                  {wi < words.length - 1 ? " " : null}
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}

/** Split a CMS headline into 1–3 balanced lines (explicit newlines win). */
export function splitHeadline(title: string, maxLines = 2): string[] {
  const t = title.trim();
  if (t.includes("\n")) return t.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  const words = t.split(/\s+/);
  if (words.length < 5) return [t];
  const lines = words.length > 12 ? Math.min(3, maxLines + 1) : maxLines;
  const target = t.length / lines;
  const out: string[] = [];
  let cur: string[] = [];
  for (const w of words) {
    const next = [...cur, w].join(" ");
    if (cur.length && next.length > target * 1.08 && out.length < lines - 1) {
      out.push(cur.join(" "));
      cur = [w];
    } else cur.push(w);
  }
  if (cur.length) out.push(cur.join(" "));
  return out;
}

export function SectionHead({
  eyebrow,
  title,
  lede,
  tone = "gold",
  dark = false,
  className = "",
  action,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  tone?: "gold" | "lok" | "rajya";
  dark?: boolean;
  className?: string;
  action?: ReactNode;
}) {
  return (
    <div className={`grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16 ${className}`}>
      <div>
        <Eyebrow tone={dark ? "light" : tone} className="mb-5">
          {eyebrow}
        </Eyebrow>
        <h2 className={`display text-[clamp(38px,5.6vw,84px)] ${dark ? "text-paper" : ""}`}>{title}</h2>
      </div>
      {lede || action ? (
        <div className="flex flex-col items-start gap-6 lg:pb-2">
          {lede ? <p className={`max-w-lg text-[16.5px] leading-relaxed ${dark ? "text-paper/65" : "text-ink-soft"}`}>{lede}</p> : null}
          {action}
        </div>
      ) : null}
    </div>
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 ${className}`}>{children}</div>;
}

/** Site-relative or absolute media URL with a safe fallback. */
export function mediaUrl(url?: string | null, fallback = "/media/parliament-poster.jpg") {
  return url && url.trim().length > 0 ? url : fallback;
}

export function postHref(kind: string, slug: string) {
  return kind === "story" ? `/stories/${slug}` : `/news/${slug}`;
}

export const POST_KIND_LABEL: Record<string, string> = {
  story: "Story",
  news: "News",
  press_release: "Press release",
};
