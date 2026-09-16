"use client";

import { useCallback } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Client-side filter state mirrored into the URL (shareable, back-button
 * friendly) without a server round trip — pages stay statically cached.
 */
export function useQueryState(): [URLSearchParams, (key: string, value: string | null) => void] {
  const params = useSearchParams();
  const pathname = usePathname();
  const set = useCallback(
    (key: string, value: string | null) => {
      const next = new URLSearchParams(window.location.search);
      if (value) next.set(key, value);
      else next.delete(key);
      const qs = next.toString();
      window.history.replaceState(null, "", `${pathname}${qs ? `?${qs}` : ""}${window.location.hash}`);
    },
    [pathname],
  );
  return [params, set];
}

export function FilterChips({
  label,
  options,
  value,
  onChange,
  allLabel = "All",
  counts,
  className,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  allLabel?: string;
  counts?: Record<string, number>;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0", className)}>
      {["", ...options].map((o) => {
        const active = o === value;
        return (
          <button
            key={o || "__all"}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o)}
            className={cn(
              "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-[13px] font-semibold whitespace-nowrap transition-colors",
              active ? "border-ink bg-ink text-paper" : "border-line bg-card text-ink-soft hover:border-ink/40 hover:text-ink",
            )}
          >
            {o || allLabel}
            {counts && <span className="tabular opacity-60">{o ? (counts[o] ?? 0) : Object.values(counts).reduce((a, b) => a + b, 0)}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <label className={cn("relative flex h-11 w-full items-center sm:w-72", className)}>
      <span className="sr-only">{placeholder}</span>
      <Search className="pointer-events-none absolute left-3.5 size-4 text-ink-mute" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-full border border-line bg-card pr-10 pl-10 text-[14px] text-ink outline-none placeholder:text-ink-mute focus:border-gold focus:ring-3 focus:ring-gold/15 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label="Clear search" className="absolute right-2 grid size-7 place-items-center rounded-full text-ink-mute hover:bg-black/5 hover:text-ink">
          <X className="size-4" aria-hidden />
        </button>
      )}
    </label>
  );
}

export function SelectFilter({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  className?: string;
}) {
  return (
    <label className={cn("flex h-11 min-w-0 items-center", className)}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full min-w-0 rounded-full border border-line bg-card pr-9 pl-4 text-[13.5px] font-semibold text-ink outline-none focus:border-gold focus:ring-3 focus:ring-gold/15"
      >
        <option value="">{label}: All</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

export const matches = (q: string, ...fields: (string | null | undefined)[]) => {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return fields.some((f) => f?.toLowerCase().includes(needle));
};
