import Image from "next/image";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Tone } from "@/lib/format";

/* Server-safe building blocks shared by every public programme page. */

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6 md:px-10", className)} {...props} />;
}

/** Thin Lok Sabha green / gold / Rajya Sabha red rule used under dark bands. */
export function ChamberRule({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("flex h-[3px] w-full", className)}>
      <span className="flex-1 bg-lok" />
      <span className="flex-1 bg-gold" />
      <span className="flex-1 bg-rajya" />
    </div>
  );
}

/**
 * Dark "chamber" hero band. The fixed site header sits over its top padding.
 */
export function PageHero({
  eyebrow,
  hindi,
  title,
  lead,
  image,
  imageAlt = "",
  children,
  className,
  size = "md",
}: {
  eyebrow: ReactNode;
  hindi?: string;
  title: ReactNode;
  lead?: ReactNode;
  image?: string | null;
  imageAlt?: string;
  children?: ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <section className={cn("relative isolate overflow-hidden bg-chamber text-paper", className)}>
      {image && (
        <>
          <Image src={image} unoptimized={!isOptimisable(image)} alt={imageAlt} fill priority sizes="100vw" className="-z-20 object-cover opacity-35" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(12,21,18,0.55)_0%,rgba(12,21,18,0.82)_55%,#0c1512_100%)]" />
        </>
      )}
      <div aria-hidden className="chamber-pattern absolute inset-0 -z-10 opacity-80" />
      <Container
        className={cn(
          "relative",
          size === "sm" && "pt-32 pb-12 md:pt-36 md:pb-14",
          size === "md" && "pt-32 pb-14 md:pt-40 md:pb-20",
          size === "lg" && "pt-36 pb-16 md:pt-48 md:pb-24",
        )}
      >
        <div className="eyebrow mb-5 flex flex-wrap items-center gap-3 text-gold-bright">
          <span className="h-px w-8 bg-gold-bright/60" aria-hidden />
          <span>{eyebrow}</span>
          {hindi && <span className="hindi text-[14px] tracking-normal text-paper/55 normal-case">{hindi}</span>}
        </div>
        <h1 className="display max-w-4xl text-[clamp(40px,6.6vw,88px)] text-paper">{title}</h1>
        {lead && <p className="mt-6 max-w-2xl text-[16.5px] leading-relaxed text-paper/70 md:text-[18px]">{lead}</p>}
        {children && <div className="mt-8">{children}</div>}
      </Container>
      <ChamberRule />
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  action,
  className,
  tone = "light",
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
  className?: string;
  tone?: "light" | "dark";
}) {
  return (
    <div className={cn("mb-8 flex flex-col gap-4 md:mb-12 md:flex-row md:items-end md:justify-between", className)}>
      <div className="min-w-0 max-w-3xl">
        {eyebrow && <div className={cn("eyebrow mb-3", tone === "dark" ? "text-gold-bright" : "text-gold")}>{eyebrow}</div>}
        <h2 className={cn("display text-[clamp(30px,4.4vw,56px)]", tone === "dark" ? "text-paper" : "text-ink")}>{title}</h2>
        {lead && <p className={cn("mt-4 max-w-2xl text-[15.5px] leading-relaxed", tone === "dark" ? "text-paper/65" : "text-ink-soft")}>{lead}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

const TAG_TONE: Record<Tone, string> = {
  neutral: "border-line bg-card text-ink-soft",
  ok: "border-ok/20 bg-ok-soft text-ok",
  warn: "border-warn/20 bg-warn-soft text-warn",
  bad: "border-bad/20 bg-bad-soft text-bad",
  info: "border-info/20 bg-info-soft text-info",
  gold: "border-gold/25 bg-gold-soft text-[#8a6320]",
  lok: "border-lok/20 bg-lok-soft text-lok",
  rajya: "border-rajya/20 bg-rajya-soft text-rajya",
};

export function Tag({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-[3px] text-[11.5px] font-semibold whitespace-nowrap", TAG_TONE[tone], className)}>
      {children}
    </span>
  );
}

/** Pill-shaped call to action used across the public site. */
export function CtaLink({
  href,
  children,
  variant = "gold",
  className,
  arrow = true,
  ...rest
}: ComponentProps<typeof Link> & { variant?: "gold" | "ink" | "outline" | "outline-light"; arrow?: boolean }) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[14px] font-bold whitespace-nowrap transition-[background-color,color,border-color] duration-300 outline-none focus-visible:ring-2 focus-visible:ring-gold-bright/70 focus-visible:ring-offset-2",
        variant === "gold" && "bg-gold-bright text-ink hover:bg-paper",
        variant === "ink" && "bg-ink text-paper hover:bg-lok",
        variant === "outline" && "border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-paper",
        variant === "outline-light" && "border border-paper/30 text-paper hover:border-paper hover:bg-paper hover:text-ink",
        className,
      )}
      {...rest}
    >
      {children}
      {arrow && <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />}
    </Link>
  );
}

const MONTH = new Intl.DateTimeFormat("en-IN", { month: "short", timeZone: "Asia/Kolkata" });
const DAY = new Intl.DateTimeFormat("en-IN", { day: "2-digit", timeZone: "Asia/Kolkata" });
const YEAR = new Intl.DateTimeFormat("en-IN", { year: "numeric", timeZone: "Asia/Kolkata" });

/** Calendar-leaf date block (IST). */
export function DateBlock({ value, tone = "light", className }: { value: string; tone?: "light" | "dark"; className?: string }) {
  const d = new Date(value);
  return (
    <div
      className={cn(
        "flex w-[68px] shrink-0 flex-col items-center overflow-hidden rounded-xl border text-center",
        tone === "light" ? "border-line bg-card" : "border-chamber-line bg-chamber-2",
        className,
      )}
    >
      <span className={cn("w-full py-1 text-[10.5px] font-bold tracking-[0.18em] uppercase", tone === "light" ? "bg-ink text-paper" : "bg-gold-bright text-ink")}>
        {MONTH.format(d)}
      </span>
      <span className={cn("serif pt-1 text-[28px] leading-none font-[420] tabular", tone === "light" ? "text-ink" : "text-paper")}>{DAY.format(d)}</span>
      <span className={cn("pb-1.5 text-[10.5px] font-semibold tabular", tone === "light" ? "text-ink-mute" : "text-paper/50")}>{YEAR.format(d)}</span>
    </div>
  );
}

/** Structured data for search engines. `<` is escaped so content can't break out of the script tag. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** Empty state for paper sections. */
export function PublicEmpty({ title, children, icon, action, className }: { title: string; children?: ReactNode; icon?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center rounded-2xl border border-dashed border-line bg-card/60 px-6 py-14 text-center", className)}>
      {icon && <div className="mb-4 grid size-12 place-items-center rounded-full bg-gold-soft text-gold [&_svg]:size-5">{icon}</div>}
      <h3 className="serif text-[22px] font-[450] text-ink">{title}</h3>
      {children && <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-ink-soft">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/**
 * CMS images may be site-relative, Supabase Storage URLs (optimised by next/image)
 * or any other absolute URL (served as-is so an unknown host never breaks a page).
 */
export function isOptimisable(src: string) {
  if (src.startsWith("/")) return true;
  try {
    const u = new URL(src);
    return u.pathname.startsWith("/storage/v1/object/public/") && (u.hostname.endsWith(".supabase.co") || u.hostname === "localhost");
  } catch {
    return false;
  }
}

/** Cover image with a graceful fallback to the programme poster. */
export function Cover({ src, alt, sizes, className, priority }: { src?: string | null; alt: string; sizes: string; className?: string; priority?: boolean }) {
  const url = src && src.length > 0 ? src : "/media/parliament-poster.jpg";
  return (
    <div className={cn("relative overflow-hidden bg-chamber", className)}>
      <Image
        src={url}
        unoptimized={!isOptimisable(url)}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
      />
    </div>
  );
}
