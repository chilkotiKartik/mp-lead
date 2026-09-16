import Link from "next/link";
import Image from "next/image";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { initials, STATUS, type Tone } from "@/lib/format";

/* ------------------------------------------------------------------ buttons */

const BTN_BASE =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition-[background-color,color,border-color,box-shadow,transform] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:ring-offset-1 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

const BTN_VARIANT = {
  primary: "bg-ink text-white hover:bg-[#252b31] shadow-sm",
  gold: "bg-gold-bright text-ink hover:bg-gold hover:text-white shadow-sm",
  lok: "bg-lok text-white hover:bg-[#185843] shadow-sm",
  outline: "border border-dash-line bg-white text-ink hover:border-ink/30 hover:bg-[#faf9f6]",
  ghost: "text-ink-soft hover:bg-black/5 hover:text-ink",
  danger: "bg-bad-soft text-bad hover:bg-bad hover:text-white",
  link: "text-lok underline-offset-4 hover:underline px-0",
} as const;

const BTN_SIZE = {
  xs: "h-7 px-2.5 text-xs",
  sm: "h-8 px-3 text-[13px]",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-[15px]",
  icon: "size-9",
} as const;

export type ButtonVariant = keyof typeof BTN_VARIANT;
export type ButtonSize = keyof typeof BTN_SIZE;

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cn(BTN_BASE, BTN_VARIANT[variant], BTN_SIZE[size], className);
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function LinkButton({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}

/* ------------------------------------------------------------------ layout */

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  back,
}: {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-7 flex flex-col gap-4 md:mb-9 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft hover:text-ink">
            <span aria-hidden>←</span> {back.label}
          </Link>
        )}
        {eyebrow && <div className="eyebrow mb-2 text-gold">{eyebrow}</div>}
        <h1 className="serif text-[28px] leading-[1.1] font-[450] tracking-[-0.015em] text-ink md:text-[34px]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-ink-soft">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-2xl border border-dash-line bg-dash-card", className)} {...props} />;
}

export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4 border-b border-dash-line px-5 py-4 md:px-6", className)}>
      <div className="min-w-0">
        <h2 className="text-[15px] font-bold text-ink">{title}</h2>
        {description && <p className="mt-0.5 text-[13px] text-ink-soft">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("px-5 py-5 md:px-6", className)} {...props} />;
}

export function Grid({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("grid gap-4 md:gap-5", className)} {...props} />;
}

/* ------------------------------------------------------------------ data display */

const TONE: Record<Tone, string> = {
  neutral: "bg-[#efece4] text-ink-soft",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
  info: "bg-info-soft text-info",
  gold: "bg-gold-soft text-[#8a6320]",
  lok: "bg-lok-soft text-lok",
  rajya: "bg-rajya-soft text-rajya",
};

const DOT: Record<Tone, string> = {
  neutral: "bg-ink-mute",
  ok: "bg-ok",
  warn: "bg-warn",
  bad: "bg-bad",
  info: "bg-info",
  gold: "bg-gold",
  lok: "bg-lok",
  rajya: "bg-rajya",
};

export function Badge({ tone = "neutral", children, className, dot = true }: { tone?: Tone; children: ReactNode; className?: string; dot?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-[3px] text-[11.5px] font-semibold whitespace-nowrap", TONE[tone], className)}>
      {dot && <span className={cn("size-1.5 rounded-full", DOT[tone])} />}
      {children}
    </span>
  );
}

/** Badge for any status enum: <StatusBadge kind="application" value="shortlisted" /> */
export function StatusBadge({ kind, value, className }: { kind: keyof typeof STATUS; value?: string | null; className?: string }) {
  if (!value) return null;
  const s = STATUS[kind]?.[value] ?? { label: value, tone: "neutral" as Tone };
  return (
    <Badge tone={s.tone} className={className}>
      {s.label}
    </Badge>
  );
}

export function StatTile({
  label,
  value,
  hint,
  tone = "neutral",
  icon,
  href,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: Tone;
  icon?: ReactNode;
  href?: string;
}) {
  const inner = (
    <>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[12px] font-bold tracking-[0.06em] text-ink-soft uppercase">{label}</span>
        {icon && <span className={cn("grid size-8 place-items-center rounded-lg [&_svg]:size-4", TONE[tone])}>{icon}</span>}
      </div>
      <div className="serif mt-3 text-[34px] leading-none font-[420] tracking-tight text-ink tabular">{value}</div>
      {hint && <div className="mt-2 text-[12.5px] text-ink-soft">{hint}</div>}
    </>
  );
  const cls = "block rounded-2xl border border-dash-line bg-white p-5 transition-[border-color,box-shadow] duration-200";
  return href ? (
    <Link href={href} className={cn(cls, "hover:border-ink/20 hover:shadow-[0_6px_24px_-12px_rgba(18,22,26,0.18)]")}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

export function Progress({ value, tone = "gold", className, label }: { value: number; tone?: Tone; className?: string; label?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={cn("w-full", className)}>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-[#ece8de]"
        role="progressbar"
        aria-valuenow={v}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div className={cn("h-full rounded-full transition-[width] duration-700 ease-out", DOT[tone])} style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}

export function Avatar({ name, src, size = 36, className }: { name?: string | null; src?: string | null; size?: number; className?: string }) {
  if (src) {
    return (
      <Image
        src={src}
        alt={name ?? ""}
        width={size}
        height={size}
        className={cn("shrink-0 rounded-full object-cover", className)}
        style={{ width: size, height: size }}
        unoptimized
      />
    );
  }
  return (
    <span
      className={cn("inline-grid shrink-0 place-items-center rounded-full bg-[linear-gradient(140deg,#1f6b52,#0c1512)] font-bold text-white", className)}
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.36) }}
      aria-hidden={!name}
    >
      {initials(name)}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-6 py-12 text-center", className)}>
      <div className="mb-4 grid size-12 place-items-center rounded-full bg-gold-soft text-gold [&_svg]:size-5">
        {icon ?? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
          </svg>
        )}
      </div>
      <h3 className="text-[15px] font-bold text-ink">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-[13.5px] leading-relaxed text-ink-soft">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function KeyValue({ items, className }: { items: { label: string; value: ReactNode }[]; className?: string }) {
  return (
    <dl className={cn("grid gap-x-6 gap-y-4 sm:grid-cols-2", className)}>
      {items.map((it) => (
        <div key={it.label} className="min-w-0">
          <dt className="text-[11.5px] font-bold tracking-[0.06em] text-ink-mute uppercase">{it.label}</dt>
          <dd className="mt-1 text-[14px] break-words text-ink">{it.value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Link-based tabs; pass the current key (usually from searchParams). */
export function Tabs({ tabs, current, className }: { tabs: { key: string; label: string; href: string; count?: number }[]; current: string; className?: string }) {
  return (
    <nav className={cn("dash-scroll -mx-1 mb-5 flex gap-1 overflow-x-auto px-1", className)} aria-label="Sections">
      {tabs.map((t) => {
        const active = t.key === current;
        return (
          <Link
            key={t.key}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-[13.5px] font-semibold whitespace-nowrap transition-colors",
              active ? "bg-ink text-white" : "text-ink-soft hover:bg-black/5 hover:text-ink",
            )}
          >
            {t.label}
            {typeof t.count === "number" && (
              <span className={cn("rounded-full px-1.5 text-[11px] tabular", active ? "bg-white/15" : "bg-black/5")}>{t.count}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

/* ------------------------------------------------------------------ tables */

export function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div className="dash-scroll w-full overflow-x-auto">
      <table className={cn("w-full border-collapse text-left text-[13.5px]", className)} {...props} />
    </div>
  );
}
export function THead(props: ComponentProps<"thead">) {
  return <thead {...props} />;
}
export function TH({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      className={cn("border-b border-dash-line bg-[#faf9f6] px-4 py-2.5 text-[11px] font-bold tracking-[0.07em] whitespace-nowrap text-ink-mute uppercase first:pl-5 last:pr-5 md:first:pl-6 md:last:pr-6", className)}
      {...props}
    />
  );
}
export function TR({ className, ...props }: ComponentProps<"tr">) {
  return <tr className={cn("border-b border-dash-line last:border-0 hover:bg-[#fbfaf7]", className)} {...props} />;
}
export function TD({ className, ...props }: ComponentProps<"td">) {
  return <td className={cn("px-4 py-3 align-middle text-ink first:pl-5 last:pr-5 md:first:pl-6 md:last:pr-6", className)} {...props} />;
}

export function Divider({ className }: { className?: string }) {
  return <hr className={cn("border-dash-line", className)} />;
}

export function Notice({ tone = "info", title, children, className }: { tone?: Tone; title?: string; children?: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-xl px-4 py-3 text-[13.5px]", TONE[tone], className)} role="status">
      {title && <div className="font-bold">{title}</div>}
      {children && <div className={cn(title && "mt-0.5", "opacity-90")}>{children}</div>}
    </div>
  );
}
