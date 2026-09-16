"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type GalleryEntry = {
  id: string;
  kind: string; // "photo" | "video"
  title: string;
  caption: string | null;
  url: string;
  album: string;
};

function optimisable(src: string) {
  if (src.startsWith("/")) return true;
  try {
    const u = new URL(src);
    return u.pathname.startsWith("/storage/v1/object/public/") && (u.hostname.endsWith(".supabase.co") || u.hostname === "localhost");
  } catch {
    return false;
  }
}

/** Local programme videos ship with a matching poster frame. */
export function posterFor(url: string) {
  return url.startsWith("/media/") && url.endsWith("-loop.mp4") ? url.replace(/-loop\.mp4$/, "-poster.jpg") : undefined;
}

function Thumb({ item, sizes }: { item: GalleryEntry; sizes: string }) {
  if (item.kind === "video") {
    const poster = posterFor(item.url);
    return (
      <>
        {poster ? (
          <Image src={poster} alt="" fill sizes={sizes} className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
        ) : (
          <video src={`${item.url}#t=0.5`} muted playsInline preload="metadata" className="absolute inset-0 size-full object-cover" aria-hidden />
        )}
        <span className="absolute inset-0 grid place-items-center bg-chamber/25">
          <span className="grid size-14 place-items-center rounded-full bg-paper/90 text-ink shadow-lg transition-transform duration-300 group-hover:scale-110">
            <Play className="ml-0.5 size-5 fill-current" aria-hidden />
          </span>
        </span>
      </>
    );
  }
  return (
    <Image
      src={item.url}
      unoptimized={!optimisable(item.url)}
      alt={item.title}
      fill
      sizes={sizes}
      className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
    />
  );
}

/**
 * Photo & video grid with album filter and a keyboard-accessible lightbox
 * (← → to move, Esc to close, swipe on touch screens).
 */
export function Gallery({
  items,
  showAlbums = true,
  limit,
  className,
  tone = "light",
}: {
  items: GalleryEntry[];
  showAlbums?: boolean;
  limit?: number;
  className?: string;
  tone?: "light" | "dark";
}) {
  const albums = useMemo(() => [...new Set(items.map((i) => i.album))], [items]);
  const [album, setAlbum] = useState<string>("");
  const filtered = useMemo(() => {
    const list = album ? items.filter((i) => i.album === album) : items;
    return limit ? list.slice(0, limit) : list;
  }, [items, album, limit]);
  const [index, setIndex] = useState<number | null>(null);

  return (
    <div className={className}>
      {showAlbums && albums.length > 1 && (
        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by album">
          {["", ...albums].map((a) => {
            const active = a === album;
            return (
              <button
                key={a || "all"}
                type="button"
                aria-pressed={active}
                onClick={() => setAlbum(a)}
                className={cn(
                  "h-9 rounded-full border px-4 text-[13px] font-semibold transition-colors",
                  tone === "light"
                    ? active
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-card text-ink-soft hover:border-ink/40 hover:text-ink"
                    : active
                      ? "border-gold-bright bg-gold-bright text-ink"
                      : "border-chamber-line text-paper/70 hover:border-paper/40 hover:text-paper",
                )}
              >
                {a || "All"}
                <span className="ml-1.5 tabular opacity-60">{a ? items.filter((i) => i.album === a).length : items.length}</span>
              </button>
            );
          })}
        </div>
      )}

      <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-4">
        {filtered.map((item, i) => (
          <li key={item.id} className={cn(i % 7 === 0 && "col-span-2 row-span-2")}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block aspect-square w-full overflow-hidden rounded-xl bg-chamber text-left outline-none focus-visible:ring-2 focus-visible:ring-gold-bright focus-visible:ring-offset-2"
              aria-label={`${item.kind === "video" ? "Play video" : "Open photo"}: ${item.title}`}
            >
              <Thumb item={item} sizes={i % 7 === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"} />
              <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-chamber/85 to-transparent px-3 pt-8 pb-2.5 text-[12.5px] font-semibold text-paper opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
                {item.title}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Lightbox items={filtered} index={index} onIndex={setIndex} />
    </div>
  );
}

function Lightbox({ items, index, onIndex }: { items: GalleryEntry[]; index: number | null; onIndex: (i: number | null) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [dir, setDir] = useState(0);
  const touchX = useRef<number | null>(null);
  const open = index !== null;
  const item = index !== null ? items[index] : undefined;

  const go = useCallback(
    (delta: number) => {
      if (index === null || items.length < 2) return;
      setDir(delta);
      onIndex((index + delta + items.length) % items.length);
    },
    [index, items.length, onIndex],
  );

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    }
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go]);

  return (
    <dialog
      ref={ref}
      data-lenis-prevent
      aria-label={item ? item.title : "Gallery"}
      onClose={() => {
        document.documentElement.style.overflow = "";
        onIndex(null);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const start = touchX.current;
        const end = e.changedTouches[0]?.clientX;
        touchX.current = null;
        if (start === null || end === undefined) return;
        if (Math.abs(end - start) > 50) go(end < start ? 1 : -1);
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-paper backdrop:bg-[#060a09]/95"
    >
      {item && (
        <div className="flex h-full flex-col" onClick={(e) => e.target === e.currentTarget && ref.current?.close()}>
          <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-6">
            <span className="eyebrow text-paper/60 tabular">
              {(index ?? 0) + 1} / {items.length} · {item.album}
            </span>
            <button
              type="button"
              autoFocus
              onClick={() => ref.current?.close()}
              className="grid size-11 place-items-center rounded-full bg-paper/10 text-paper transition-colors hover:bg-paper hover:text-ink"
              aria-label="Close gallery"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 md:px-20">
            <AnimatePresence mode="popLayout" initial={false} custom={dir}>
              <motion.div
                key={item.id}
                custom={dir}
                initial={{ opacity: 0, x: dir * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -60 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="relative h-full w-full"
              >
                {item.kind === "video" ? (
                  <div className="flex h-full items-center justify-center">
                    <video
                      key={item.url}
                      src={item.url}
                      poster={posterFor(item.url)}
                      controls
                      autoPlay
                      muted
                      playsInline
                      loop
                      className="max-h-full w-full max-w-5xl rounded-lg bg-black"
                    >
                      Your browser can&apos;t play this video.
                    </video>
                  </div>
                ) : (
                  <Image src={item.url} unoptimized={!optimisable(item.url)} alt={item.title} fill sizes="100vw" className="object-contain" quality={90} />
                )}
              </motion.div>
            </AnimatePresence>

            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous"
                  className="absolute top-1/2 left-2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-chamber/70 text-paper backdrop-blur transition-colors hover:bg-paper hover:text-ink md:left-5 md:size-12"
                >
                  <ChevronLeft className="size-5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next"
                  className="absolute top-1/2 right-2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-chamber/70 text-paper backdrop-blur transition-colors hover:bg-paper hover:text-ink md:right-5 md:size-12"
                >
                  <ChevronRight className="size-5" aria-hidden />
                </button>
              </>
            )}
          </div>

          <div className="mx-auto w-full max-w-3xl px-4 pt-4 pb-6 text-center md:pb-8">
            <p className="serif text-[20px] leading-snug text-paper md:text-[24px]">{item.title}</p>
            {item.caption && <p className="mt-1 text-[14px] text-paper/60">{item.caption}</p>}
            <p className="sr-only" aria-live="polite">
              Item {(index ?? 0) + 1} of {items.length}: {item.title}
            </p>
          </div>
        </div>
      )}
    </dialog>
  );
}
