import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPostSummaries, getVisiblePost, postDate, type PostKind, type PostSummary } from "@/lib/public-data-extra";
import { Container, JsonLd, PageHero, PublicEmpty, isOptimisable } from "@/components/public/primitives";
import { Suspense } from "react";
import { PostsIndex, PostsIndexStatic, type IndexPost } from "@/components/public/PostsIndex";
import { Markdown } from "@/components/public/Markdown";
import { ShareLinks } from "@/components/public/ShareLinks";
import { KIND_LABEL, PostCard, postHref } from "@/components/public/cards";
import { fmtDate } from "@/lib/format";
import { SITE_URL } from "@/lib/site";

export const toIndex = (p: PostSummary): IndexPost => ({
  id: p.id, kind: p.kind, slug: p.slug, title: p.title, excerpt: p.excerpt, cover_url: p.cover_url,
  category: p.category, author_name: p.author_name, read_minutes: p.read_minutes, date: postDate(p), attachment_url: p.attachment_url,
});

export async function PostsListing({ kinds, eyebrow, hindi, title, lead }: { kinds: PostKind[]; eyebrow: string; hindi: string; title: React.ReactNode; lead: string }) {
  const posts = (await getPostSummaries(kinds)).map(toIndex);
  return (
    <>
      <PageHero eyebrow={eyebrow} hindi={hindi} title={title} lead={lead} image={posts[0]?.cover_url ?? "/media/parliament-poster.jpg"} />
      <Container className="py-14 md:py-20">
        {posts.length ? <Suspense fallback={<PostsIndexStatic posts={posts} showKind={kinds.length > 1} />}><PostsIndex posts={posts} showKind={kinds.length > 1} /></Suspense> : <PublicEmpty title="Nothing published yet">New pieces appear here as soon as the team publishes them.</PublicEmpty>}
      </Container>
    </>
  );
}

export async function PostDetail({ slug, kinds, backHref, backLabel }: { slug: string; kinds: PostKind[]; backHref: string; backLabel: string }) {
  const post = await getVisiblePost(slug);
  if (!post || !kinds.includes(post.kind)) notFound();
  const related = (await getPostSummaries(kinds, 4)).filter((p) => p.id !== post.id).slice(0, 3).map(toIndex);
  const url = `${SITE_URL}${postHref(post)}`;
  const cover = post.cover_url || "/media/parliament-poster.jpg";
  return (
    <article>
      <JsonLd data={{ "@context": "https://schema.org", "@type": post.kind === "story" ? "Article" : "NewsArticle", headline: post.title, datePublished: postDate(post), author: { "@type": "Organization", name: post.author_name ?? "MP LEAD" }, image: cover }} />
      <header className="relative isolate overflow-hidden bg-chamber pt-32 pb-16 text-paper md:pt-44 md:pb-24">
        <Image src={cover} alt="" fill priority sizes="100vw" unoptimized={!isOptimisable(cover)} className="-z-10 object-cover opacity-30" />
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-chamber/40 via-chamber/80 to-chamber" />
        <Container className="max-w-4xl">
          <Link href={backHref} className="text-[13.5px] font-semibold text-paper/60 hover:text-paper">← {backLabel}</Link>
          <p className="eyebrow mt-8 text-gold-bright">{KIND_LABEL[post.kind]}{post.category ? ` · ${post.category}` : ""}</p>
          <h1 className="display mt-4 text-[clamp(40px,6vw,84px)]">{post.title}</h1>
          {post.excerpt && <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-paper/70">{post.excerpt}</p>}
          <p className="mt-8 text-[13.5px] text-paper/55">{post.author_name ?? "MP LEAD"} · {fmtDate(postDate(post), { day: "numeric", month: "long", year: "numeric" })} · {post.read_minutes} min read</p>
        </Container>
      </header>
      <Container className="grid max-w-5xl gap-12 py-14 md:py-20 lg:grid-cols-[1fr_200px]">
        <div>
          <Markdown>{post.body}</Markdown>
          {post.attachment_url && (
            <a href={post.attachment_url} className="mt-10 inline-flex rounded-full border border-ink/20 px-5 py-3 text-[14px] font-bold hover:bg-ink hover:text-paper">Download the release (PDF)</a>
          )}
        </div>
        <aside className="lg:sticky lg:top-28 lg:h-fit">
          <p className="eyebrow mb-3 text-ink-mute">Share</p>
          <ShareLinks url={url} title={post.title} />
        </aside>
      </Container>
      {related.length > 0 && (
        <section className="border-t border-line bg-paper-dim py-16">
          <Container>
            <h2 className="display mb-8 text-[36px]">Read next</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {related.map((p) => <PostCard key={p.id} post={p} />)}
            </div>
          </Container>
        </section>
      )}
    </article>
  );
}

export async function postMetadata(slug: string) {
  const post = await getVisiblePost(slug);
  if (!post) return { title: "Not found" };
  return { title: post.title, description: post.excerpt ?? undefined, openGraph: { images: post.cover_url ? [post.cover_url] : undefined } };
}
