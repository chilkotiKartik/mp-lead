import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getSettings } from "@/lib/public-data";
import { Container, PageHero } from "@/components/public/primitives";
import { ContactForm } from "./ContactForm";

export const revalidate = 300;
export const metadata: Metadata = { title: "Contact", description: "Write to the MP LEAD programme office." };

export default async function ContactPage() {
  const { contact } = await getSettings();
  const rows = [
    { icon: MapPin, label: "Office", value: contact.address },
    { icon: Clock, label: "Hours", value: contact.hours },
    contact.email ? { icon: Mail, label: "Email", value: <a className="underline" href={`mailto:${contact.email}`}>{contact.email}</a> } : null,
    contact.phone ? { icon: Phone, label: "Phone", value: <a className="underline" href={`tel:${contact.phone}`}>{contact.phone}</a> } : null,
  ].filter(Boolean) as { icon: typeof MapPin; label: string; value: React.ReactNode }[];
  return (
    <>
      <PageHero size="sm" eyebrow="Contact" hindi="संपर्क" title={<>Write to the <em className="text-gold-bright">programme office.</em></>}
        lead="Questions about eligibility, partnerships, media or the alumni network — we read every message." image="/media/frames/facade.jpg" />
      <Container className="grid gap-10 py-14 md:py-20 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="flex flex-col gap-6">
          {rows.map((r) => (
            <div key={r.label} className="flex gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold-soft text-gold"><r.icon className="size-5" /></span>
              <div>
                <p className="eyebrow text-ink-mute">{r.label}</p>
                <p className="mt-1 text-[16px]">{r.value}</p>
              </div>
            </div>
          ))}
          <div className="mt-4 rounded-[22px] bg-chamber p-7 text-paper">
            <p className="serif text-[24px]">Applying?</p>
            <p className="mt-2 text-[14.5px] text-paper/65">Most answers are in the FAQ. Already applied? Track your status with your reference code.</p>
            <div className="mt-5 flex flex-wrap gap-3 text-[14px] font-bold">
              <Link href="/faq" className="rounded-full bg-gold-bright px-5 py-2.5 text-ink">Read the FAQ</Link>
              <Link href="/apply/track" className="rounded-full border border-paper/30 px-5 py-2.5">Track application</Link>
            </div>
          </div>
        </div>
        <ContactForm />
      </Container>
    </>
  );
}
