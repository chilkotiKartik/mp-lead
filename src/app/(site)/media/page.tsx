import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { getGallery, getMediaCoverage, getPosts } from "@/lib/public-data";
import { Container, PageHero, PublicEmpty, SectionHeading, Tag } from "@/components/public/primitives";
import { Gallery } from "@/components/public/Gallery";
import { fmtDate } from "@/lib/format";

export const revalidate = 300;
export const metadata: Metadata = { title: "Media & press", description: "Press releases, coverage and the MP LEAD photo and video gallery." };

export default async function MediaPage() {
  const [releases, coverage, gallery] = await Promise.all([getPosts("press_release", 12), getMediaCoverage(), getGallery(60)]);
  return (
    <>
      <PageHero eyebrow="Media & press" title={<>News, coverage <em className="text-gold-bright">and the archive.</em></>}
        lead="Press releases, media coverage, photographs and film from the fellowship." image="/media/frames/rajya-sabha-chamber.jpg" />
      <Container className="py-14 md:py-20">
        <SectionHeading eyebrow="Gallery" title="Photographs & film." />
        {gallery.length ? <Gallery items={gallery} /> : <PublicEmpty title="No media yet" />}

        <div className="mt-20 grid gap-12 lg:grid-cols-2">
          <section>
            <SectionHeading eyebrow="Press releases" title="From the programme office." />
            {releases.length ? (
              <ul className="divide-y divide-line border-y border-line">
                {releases.map((r) => (
                  <li key={r.id} className="py-5">
                    <Link href={`/news/${r.slug}`} className="serif text-[21px] hover:text-lok">{r.title}</Link>
                    <p className="text-[13px] text-ink-mute">{fmtDate(r.publish_at ?? r.created_at)}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-ink-soft">No press releases yet.</p>}
          </section>
          <section>
            <SectionHeading eyebrow="Coverage" title="MP LEAD in the media." />
            {coverage.length ? (
              <ul className="divide-y divide-line border-y border-line">
                {coverage.map((c) => (
                  <li key={c.id} className="py-5">
                    <div className="flex items-center gap-2"><Tag>{c.medium}</Tag><span className="text-[13px] text-ink-mute">{c.outlet} · {fmtDate(c.published_on)}</span></div>
                    {c.url ? <a href={c.url} target="_blank" rel="noreferrer" className="serif mt-2 inline-flex items-center gap-2 text-[21px] hover:text-lok">{c.headline} <ExternalLink className="size-4" /></a> : <p className="serif mt-2 text-[21px]">{c.headline}</p>}
                  </li>
                ))}
              </ul>
            ) : <p className="text-ink-soft">Coverage will be listed here as it is published.</p>}
          </section>
        </div>
      </Container>
    </>
  );
}
