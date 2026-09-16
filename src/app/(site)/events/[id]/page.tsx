import { notFound } from "next/navigation";
import { CalendarPlus, Clock, MapPin, Mic } from "lucide-react";
import { getPublicEvent, isUuid } from "@/lib/public-data-extra";
import { Container, CtaLink, PageHero, Tag } from "@/components/public/primitives";
import { EVENT_KIND, fmtDate, fmtTime } from "@/lib/format";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/events/[id]">) {
  const { id } = await params;
  const e = isUuid(id) ? await getPublicEvent(id) : null;
  return e ? { title: e.title, description: e.description ?? undefined } : { title: "Event not found" };
}

export default async function EventPage({ params }: PageProps<"/events/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const e = await getPublicEvent(id);
  if (!e) notFound();
  const k = EVENT_KIND[e.kind];
  const facts = [
    { icon: Clock, label: "When", value: `${fmtDate(e.starts_at, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, ${fmtTime(e.starts_at)}${e.ends_at ? ` – ${fmtDate(e.ends_at, { day: "numeric", month: "short" })} ${fmtTime(e.ends_at)}` : ""} IST` },
    { icon: MapPin, label: "Where", value: e.venue ?? "Venue to be announced" },
    e.speaker ? { icon: Mic, label: "Speaker", value: e.speaker } : null,
  ].filter(Boolean) as { icon: typeof Clock; label: string; value: string }[];
  return (
    <>
      <PageHero eyebrow={<Tag tone={k?.tone}>{k?.label ?? e.kind}</Tag>} title={e.title} lead={e.description} image={e.cover_url ?? "/media/parliament-poster.jpg"}>
        <div className="flex flex-wrap gap-3">
          <CtaLink href={`/api/events/${e.id}/ics`} prefetch={false}><CalendarPlus className="size-4" /> Add to calendar</CtaLink>
          <CtaLink href="/events" variant="outline-light" arrow={false}>All events</CtaLink>
        </div>
      </PageHero>
      <Container className="grid gap-5 py-14 md:grid-cols-3 md:py-20">
        {facts.map((f) => (
          <div key={f.label} className="rounded-[22px] border border-line bg-card p-6">
            <f.icon className="size-5 text-gold" />
            <p className="eyebrow mt-4 text-ink-mute">{f.label}</p>
            <p className="serif mt-1 text-[21px] leading-snug">{f.value}</p>
          </div>
        ))}
        {e.batch && <p className="text-[14px] text-ink-soft md:col-span-3">Part of the {e.batch.name} programme.</p>}
      </Container>
    </>
  );
}
