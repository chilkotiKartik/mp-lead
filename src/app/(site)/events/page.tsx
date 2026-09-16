import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { getPublicEvents } from "@/lib/public-data";
import { Container, DateBlock, PageHero, PublicEmpty, Tag, Cover } from "@/components/public/primitives";
import { EVENT_KIND, fmtTime, nowMs } from "@/lib/format";

export const revalidate = 300;
export const metadata: Metadata = { title: "Events", description: "Workshops, Parliament visits, field engagement and convenings." };

export default async function EventsPage() {
  const events = await getPublicEvents();
  const now = nowMs();
  const upcoming = events.filter((e) => new Date(e.ends_at ?? e.starts_at).getTime() >= now);
  const past = events.filter((e) => new Date(e.ends_at ?? e.starts_at).getTime() < now).reverse();
  const featured = upcoming[0];
  return (
    <>
      <PageHero eyebrow="Programme calendar" hindi="कार्यक्रम" title={<>Where the cohort <em className="text-gold-bright">gathers.</em></>}
        lead="Orientation, workshops, institutional visits, district fieldwork and the final presentations." image={featured?.cover_url ?? "/media/frames/lok-sabha-chamber.jpg"} />
      <Container className="py-14 md:py-20">
        {events.length === 0 && <PublicEmpty title="No public events yet">Dates are published here once confirmed.</PublicEmpty>}
        {upcoming.length > 0 && (
          <section>
            <h2 className="eyebrow mb-6 text-gold">Upcoming</h2>
            <ol className="flex flex-col gap-4">
              {upcoming.map((e) => <EventRow key={e.id} e={e} />)}
            </ol>
          </section>
        )}
        {past.length > 0 && (
          <section className="mt-16">
            <h2 className="eyebrow mb-6 text-ink-mute">Past</h2>
            <ol className="flex flex-col gap-4 opacity-85">
              {past.map((e) => <EventRow key={e.id} e={e} />)}
            </ol>
          </section>
        )}
      </Container>
    </>
  );
}

function EventRow({ e }: { e: Awaited<ReturnType<typeof getPublicEvents>>[number] }) {
  const k = EVENT_KIND[e.kind];
  return (
    <li>
      <Link href={`/events/${e.id}`} className="group grid items-center gap-5 rounded-[22px] border border-line bg-card p-4 transition-shadow hover:shadow-[0_20px_60px_-35px_rgba(12,21,18,0.5)] sm:grid-cols-[68px_1fr_180px] md:p-5">
        <DateBlock value={e.starts_at} />
        <div className="min-w-0">
          <Tag tone={k?.tone}>{k?.label ?? e.kind}</Tag>
          <h3 className="serif mt-2 text-[24px] leading-tight transition-colors group-hover:text-lok">{e.title}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-[13.5px] text-ink-soft"><MapPin className="size-3.5" />{e.venue ?? "Venue to be announced"} · {fmtTime(e.starts_at)} IST{e.batch ? ` · ${e.batch.name}` : ""}</p>
        </div>
        <div className="relative hidden aspect-[4/3] overflow-hidden rounded-2xl sm:block">
          <Cover src={e.cover_url} alt="" sizes="180px" className="transition-transform duration-700 group-hover:scale-105" />
        </div>
      </Link>
    </li>
  );
}
