import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Json } from "@/lib/supabase/database.types";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Cover, Tag } from "./primitives";

export type Metric = { label: string; value: string };

/** projects.metrics is free-form JSON; keep only well-formed {label, value} pairs. */
export function parseMetrics(raw: Json | null | undefined): Metric[] {
  if (!Array.isArray(raw)) return [];
  const out: Metric[] = [];
  for (const m of raw) {
    if (m && typeof m === "object" && !Array.isArray(m)) {
      const label = m.label;
      const value = m.value;
      if (typeof label === "string" && (typeof value === "string" || typeof value === "number")) out.push({ label, value: String(value) });
    }
  }
  return out;
}

export type ProjectCardData = {
  id: string;
  slug: string;
  title: string;
  category: string;
  state: string | null;
  district: string | null;
  summary: string | null;
  cover_url: string | null;
  metrics: Json;
  batch: { name: string } | null;
};

export function ProjectCard({ project, className, priority }: { project: ProjectCardData; className?: string; priority?: boolean }) {
  const metrics = parseMetrics(project.metrics).slice(0, 3);
  const place = [project.district, project.state].filter(Boolean).join(", ");
  return (
    <article className={cn("group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-card transition-[box-shadow,border-color] duration-300 hover:border-ink/20 hover:shadow-[0_18px_50px_-28px_rgba(12,21,18,0.45)]", className)}>
      <Cover src={project.cover_url} alt="" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[16/10]" priority={priority} />
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Tag tone="lok">{project.category}</Tag>
          {project.batch && <Tag>{project.batch.name}</Tag>}
        </div>
        <h3 className="serif text-[22px] leading-tight font-[450] text-ink">
          <Link href={`/projects/${project.slug}`} className="outline-none after:absolute after:inset-0 focus-visible:underline">
            {project.title}
          </Link>
        </h3>
        {place && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-soft">
            <MapPin className="size-3.5 text-rajya" aria-hidden />
            {place}
          </p>
        )}
        {project.summary && <p className="mt-3 line-clamp-3 text-[14.5px] leading-relaxed text-ink-soft">{project.summary}</p>}
        <div className="mt-auto pt-5">
          {metrics.length > 0 && (
            <dl className="grid grid-cols-3 gap-2 border-t border-line pt-4">
              {metrics.map((m) => (
                <div key={m.label} className="min-w-0">
                  <dt className="truncate text-[10.5px] font-bold tracking-[0.12em] text-ink-mute uppercase">{m.label}</dt>
                  <dd className="serif mt-0.5 truncate text-[22px] leading-none text-ink tabular">{m.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
      <span aria-hidden className="absolute top-4 right-4 grid size-10 place-items-center rounded-full bg-paper/90 text-ink opacity-0 shadow transition-all duration-300 group-hover:opacity-100">
        <ArrowUpRight className="size-4" />
      </span>
    </article>
  );
}

export type PostCardData = {
  id: string;
  kind: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_url: string | null;
  category: string | null;
  author_name: string | null;
  read_minutes: number;
  date: string;
};

export function postHref(p: { kind: string; slug: string }) {
  return p.kind === "story" ? `/stories/${p.slug}` : `/news/${p.slug}`;
}

export const KIND_LABEL: Record<string, string> = { story: "Story", news: "News", press_release: "Press release" };

export function PostCard({ post, className, showKind }: { post: PostCardData; className?: string; showKind?: boolean }) {
  return (
    <article className={cn("group relative flex h-full flex-col", className)}>
      <Cover src={post.cover_url} alt="" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[4/3] rounded-xl" />
      <div className="eyebrow mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-gold">
        {showKind && <span className={post.kind === "press_release" ? "text-rajya" : "text-lok"}>{KIND_LABEL[post.kind] ?? post.kind}</span>}
        {post.category && post.category !== KIND_LABEL[post.kind] && <span>{post.category}</span>}
        <span className="h-px w-5 bg-line" aria-hidden />
        <span className="text-ink-mute">{post.read_minutes} min read</span>
      </div>
      <h3 className="serif mt-2 text-[22px] leading-tight font-[450] text-ink transition-colors group-hover:text-lok md:text-[24px]">
        <Link href={postHref(post)} className="outline-none after:absolute after:inset-0 focus-visible:underline">
          {post.title}
        </Link>
      </h3>
      {post.excerpt && <p className="mt-2 line-clamp-3 text-[14.5px] leading-relaxed text-ink-soft">{post.excerpt}</p>}
      <p className="mt-auto pt-3 text-[12.5px] font-medium text-ink-mute">
        <time dateTime={post.date}>{fmtDate(post.date)}</time>
        {post.author_name && <> · {post.author_name}</>}
      </p>
    </article>
  );
}
