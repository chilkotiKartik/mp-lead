"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Search, Loader2 } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

function useParamSetter() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const set = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    next.delete("page");
    start(() => router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false }));
  };
  return { set, params, pending };
}

/** Search box bound to ?q= (debounced). */
export function SearchInput({ placeholder = "Search…", param = "q", className }: { placeholder?: string; param?: string; className?: string }) {
  const { set, params, pending } = useParamSetter();
  const [value, setValue] = useState(params.get(param) ?? "");
  useEffect(() => {
    const current = params.get(param) ?? "";
    if (value === current) return;
    const t = setTimeout(() => set({ [param]: value }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <label className={cn("relative flex h-10 min-w-[220px] items-center", className)}>
      <span className="sr-only">{placeholder}</span>
      {pending ? (
        <Loader2 className="pointer-events-none absolute left-3 size-4 animate-spin text-ink-mute" />
      ) : (
        <Search className="pointer-events-none absolute left-3 size-4 text-ink-mute" />
      )}
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-lg border border-[#d9d5cb] bg-white pr-3 pl-9 text-[14px] outline-none placeholder:text-ink-mute focus:border-gold focus:ring-3 focus:ring-gold/15"
      />
    </label>
  );
}

/** Dropdown bound to a query param. */
export function FilterSelect({
  param,
  options,
  allLabel = "All",
  label,
  className,
}: {
  param: string;
  options: { value: string; label: string }[];
  allLabel?: string;
  label: string;
  className?: string;
}) {
  const { set, params } = useParamSetter();
  return (
    <label className={cn("flex h-10 items-center", className)}>
      <span className="sr-only">{label}</span>
      <select
        value={params.get(param) ?? ""}
        onChange={(e) => set({ [param]: e.target.value })}
        className="h-10 rounded-lg border border-[#d9d5cb] bg-white pr-8 pl-3 text-[13.5px] font-medium outline-none focus:border-gold focus:ring-3 focus:ring-gold/15"
      >
        <option value="">
          {label}: {allLabel}
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Toolbar({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mb-4 flex flex-wrap items-center gap-2.5", className)}>{children}</div>;
}

/** Simple prev/next pagination using ?page= */
export function Pagination({ page, pageSize, total, basePath, params }: { page: number; pageSize: number; total: number; basePath: string; params: Record<string, string | undefined> }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  const href = (p: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v && k !== "page") q.set(k, v);
    if (p > 1) q.set("page", String(p));
    return `${basePath}${q.size ? `?${q}` : ""}`;
  };
  return (
    <div className="flex items-center justify-between border-t border-dash-line px-5 py-3 text-[13px] text-ink-soft md:px-6">
      <span className="tabular">
        {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}
      </span>
      <div className="flex gap-2">
        <Link aria-disabled={page <= 1} href={href(Math.max(1, page - 1))} className={cn("rounded-lg border border-dash-line px-3 py-1.5 font-semibold", page <= 1 && "pointer-events-none opacity-40")}>
          Previous
        </Link>
        <Link aria-disabled={page >= pages} href={href(Math.min(pages, page + 1))} className={cn("rounded-lg border border-dash-line px-3 py-1.5 font-semibold", page >= pages && "pointer-events-none opacity-40")}>
          Next
        </Link>
      </div>
    </div>
  );
}
