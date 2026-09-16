"use client";

import Link from "next/link";
import { useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Download } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { KIND_LABEL, PostCard, postHref, type PostCardData } from "./cards";
import { Cover } from "./primitives";
import { FilterChips, useQueryState } from "./filters";

export type IndexPost = PostCardData & { attachment_url: string | null };

function Featured({ post, showKind }: { post: IndexPost; showKind?: boolean }) {
  return (
    <article className="group relative grid gap-6 border-b border-line pb-12 md:grid-cols-[1.2fr_1fr] md:items-center md:gap-12">
      <Cover src={post.cover_url} alt="" sizes="(min-width: 768px) 55vw, 100vw" className="aspect-[4/3] rounded-2xl md:aspect-[16/11]" priority />
      <div>
        <div className="eyebrow mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-gold">
          <span>Latest</span>
          <span className="h-px w-6 bg-line" aria-hidden />
          {showKind && <span className={post.kind === "press_release" ? "text-rajya" : "text-lok"}>{KIND_LABEL[post.kind]}</span>}
          {post.category && post.category !== KIND_LABEL[post.kind] && <span>{post.category}</span>}
        </div>
        <h2 className="display text-[clamp(32px,4.4vw,58px)] transition-colors group-hover:text-lok">
          <Link href={postHref(post)} className="outline-none after:absolute after:inset-0 focus-visible:underline">
            {post.title}
          </Link>
        </h2>
        {post.excerpt && <p className="mt-5 max-w-lg text-[16.5px] leading-relaxed text-ink-soft">{post.excerpt}</p>}
        <p className="mt-6 text-[13px] font-medium text-ink-mute">
          <time dateTime={post.date}>{fmtDate(post.date)}</time>
          {post.author_name && <> · {post.author_name}</>} · {post.read_minutes} min read
        </p>
        {post.attachment_url && (
          <a
            href={post.attachment_url}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 mt-5 inline-flex h-10 items-center gap-2 rounded-full border border-line bg-card px-4 text-[13px] font-semibold text-ink hover:border-ink"
          >
            <Download className="size-4" aria-hidden /> Download release
          </a>
        )}
      </div>
    </article>
  );
}

/** Editorial listing: featured lead + grid, with a category filter synced to ?category=. */
export function PostsIndex({ posts, showKind = false, filterLabel = "Filter by category" }: { posts: IndexPost[]; showKind?: boolean; filterLabel?: string }) {
  const [params, setParam] = useQueryState();
  const category = params.get("category") ?? "";
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const p of posts) {
      const k = p.category ?? "Other";
      c[k] = (c[k] ?? 0) + 1;
    }
    return c;
  }, [posts]);
  const categories = Object.keys(counts).sort();
  const shown = category ? posts.filter((p) => (p.category ?? "Other") === category) : posts;
  const [lead, ...rest] = shown;

  return (
    <div>
      {categories.length > 1 && (
        <div className="mb-10 border-b border-line pb-6">
          <FilterChips label={filterLabel} options={categories} value={category} onChange={(v) => setParam("category", v || null)} counts={counts} />
        </div>
      )}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={category || "all"} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
          {lead ? <Featured post={lead} showKind={showKind} /> : <p className="py-10 text-center text-ink-soft">Nothing in this category yet.</p>}
          {rest.length > 0 && (
            <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((p) => (
                <li key={p.id}>
                  <PostCard post={p} showKind={showKind} />
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/** Non-interactive version used as the Suspense fallback (server HTML). */
export function PostsIndexStatic({ posts, showKind = false }: { posts: IndexPost[]; showKind?: boolean }) {
  const [lead, ...rest] = posts;
  if (!lead) return null;
  return (
    <div>
      <Featured post={lead} showKind={showKind} />
      {rest.length > 0 && (
        <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <li key={p.id}>
              <PostCard post={p} showKind={showKind} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
