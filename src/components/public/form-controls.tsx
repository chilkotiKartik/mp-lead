import type { ComponentProps, ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * Paper-styled form controls for the public site. Stateless and server-safe;
 * callers pass `error` explicitly so these work with any form strategy.
 */

export const PUBLIC_CONTROL =
  "w-full min-w-0 rounded-xl border border-line bg-card px-4 text-[15px] text-ink shadow-[inset_0_1px_0_rgba(18,22,26,0.02)] outline-none transition-[border-color,box-shadow] placeholder:text-ink-mute/80 hover:border-ink/25 focus:border-gold focus:ring-4 focus:ring-gold/15 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-bad aria-invalid:ring-bad/10";

export function PublicField({
  id,
  label,
  hint,
  error,
  required,
  optional,
  counter,
  children,
  className,
}: {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  optional?: boolean;
  counter?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[13.5px] font-semibold text-ink">
          {label}
          {required && (
            <span className="ml-0.5 text-rajya" aria-hidden>
              *
            </span>
          )}
          {optional && <span className="ml-1.5 text-[12px] font-medium text-ink-mute">Optional</span>}
        </label>
        {counter}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-[12.5px] font-semibold text-bad" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[12.5px] leading-relaxed text-ink-mute">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** aria wiring for a control inside PublicField. */
export function describedBy(id: string, error?: string, hint?: ReactNode) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  } as const;
}

export function PublicInput({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(PUBLIC_CONTROL, "h-12", className)} {...props} />;
}

export function PublicTextarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(PUBLIC_CONTROL, "min-h-[140px] resize-y py-3 leading-relaxed", className)} {...props} />;
}

export function PublicSelect({
  className,
  options,
  placeholder,
  ...props
}: ComponentProps<"select"> & { options: readonly (string | { value: string; label: string })[]; placeholder?: string }) {
  return (
    <div className="relative min-w-0">
      <select className={cn(PUBLIC_CONTROL, "h-12 cursor-pointer appearance-none pr-10", className)} {...props}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) =>
          typeof o === "string" ? (
            <option key={o} value={o}>
              {o}
            </option>
          ) : (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ),
        )}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-mute" aria-hidden />
    </div>
  );
}

/** Visually hidden field that only bots fill in. */
export function Honeypot({ name = "website" }: { name?: string }) {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Leave this empty
        <input type="text" name={name} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

export function PrimaryButton({ className, children, ...props }: ComponentProps<"button">) {
  return (
    <button
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[14px] font-bold whitespace-nowrap text-paper transition-colors outline-none hover:bg-lok focus-visible:ring-4 focus-visible:ring-gold/30 disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:size-4",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function GhostButton({ className, children, ...props }: ComponentProps<"button">) {
  return (
    <button
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line bg-card px-5 text-[14px] font-semibold whitespace-nowrap text-ink transition-colors outline-none hover:border-ink/40 focus-visible:ring-4 focus-visible:ring-gold/30 disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
