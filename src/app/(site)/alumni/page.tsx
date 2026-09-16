import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { getPublicAlumni } from "@/lib/public-data";
import { getPublicAlumniUpdates } from "@/lib/public-data-extra";
import { Container, CtaLink, PageHero, PublicEmpty, SectionHeading, Tag } from "@/components/public/primitives";
import { fmtDate } from "@/lib/format";

export const revalidate = 300;
export const metadata: Metadata = { title: "Alumni", description: "Where MP LEAD fellows go next." };

export default async function AlumniPage() {
  const [alumni, updates] = await Promise.all([getPublicAlumni(), getPublicAlumniUpdates(8)]);
  return (
    <>
      <PageHero eyebrow="Alumni network" title={<>Every fellow graduates <em className="text-gold-bright">into the network.</em></>}
        lead="Graduates carry the fellowship's perspective into research, public administration, law and the legislature." image="/images/mplead-group-portrait.jpg" />
      <Container className="py-14 md:py-20">
        {alumni.length === 0 ? (
          <PublicEmpty title="Alumni profiles are on their way">Profiles appear here once graduates choose to share them.</PublicEmpty>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {alumni.map((a) => (
              <article key={a.id} className="flex flex-col rounded-[22px] border border-line bg-card p-6">
                <div className="flex items-center gap-4">
                  <span className="grid size-14 shrink-0 place-items-center rounded-full bg-[linear-gradient(140deg,#1f6b52,#0c1512)] serif text-[20px] text-paper">
                    {a.full_name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                  </span>
                  <div className="min-w-0">
                    <h2 className="serif truncate text-[22px]">{a.full_name}</h2>
                    <p className="text-[13px] text-ink-mute">{a.batch?.name ?? "MP LEAD"}{a.state ? ` · ${a.state}` : ""}</p>
                  </div>
                </div>
                <p className="mt-5 text-[15px] font-semibold">{a.current_position ?? "—"}</p>
                <p className="text-[14px] text-ink-soft">{a.organisation}</p>
                <div className="mt-auto flex items-center justify-between pt-5">
                  {a.sector ? <Tag tone="lok">{a.sector}</Tag> : <span />}
                  {a.linkedin_url && <a href={a.linkedin_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[13px] font-semibold text-lok">LinkedIn <ExternalLink className="size-3.5" /></a>}
                </div>
              </article>
            ))}
          </div>
        )}
        {updates.length > 0 && (
          <section className="mt-20">
            <SectionHeading eyebrow="Latest from alumni" title="Where they are now." />
            <ol className="divide-y divide-line border-y border-line">
              {updates.map((u) => (
                <li key={u.id} className="grid gap-2 py-5 md:grid-cols-[160px_1fr]">
                  <span className="text-[13px] text-ink-mute">{fmtDate(u.happened_on ?? u.created_at)}</span>
                  <div>
                    <p className="font-semibold">{u.title}</p>
                    {u.body && <p className="text-[14px] text-ink-soft">{u.body}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
        <div className="mt-14"><CtaLink href="/apply" variant="ink">Become a fellow</CtaLink></div>
      </Container>
    </>
  );
}
