import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { getOpenBatch, getSettings } from "@/lib/public-data";
import { fmtDate } from "@/lib/format";
import { Chakra, Wordmark } from "./brand";
import { FOOTER_COLUMNS } from "./nav-config";
import { BackToTop, FooterMark, HideOnPaths } from "./FooterIslands";
import { SocialIcon, SOCIAL_LABELS, type SocialKey } from "./social";

/** Public-site footer: closing CTA, link columns, CMS contact + social, status. */
export async function SiteFooter() {
  const [settings, batch] = await Promise.all([getSettings(), getOpenBatch()]);
  const { contact, social } = settings;
  const socials = (Object.keys(SOCIAL_LABELS) as SocialKey[])
    .map((k) => ({ key: k, url: (social[k] ?? "").trim() }))
    .filter((s) => /^https?:\/\//.test(s.url));
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-chamber text-paper" aria-label="Site footer">
      {/* Closing CTA */}
      <HideOnPaths paths={["/", "/apply", "/apply/track"]}>
      <div className="relative isolate overflow-hidden border-b border-chamber-line">
        <Image
          src="/media/frames/rajya-sabha-hemicycle.jpg"
          alt=""
          fill
          sizes="100vw"
          className="-z-10 object-cover opacity-[0.16] mix-blend-luminosity"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-chamber via-chamber/70 to-chamber" />
        <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-20 sm:px-6 md:py-28 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:px-10">
          <div>
            <p className="eyebrow mb-6 flex items-center gap-3 text-gold-bright">
              <span className={`mp-live size-2 rounded-full ${batch ? "bg-gold-bright" : "bg-paper/40"}`} />
              {batch ? `${batch.name} applications open` : "Applications currently closed"}
            </p>
            <h2 id="footer-cta" className="display text-[clamp(44px,7.4vw,112px)]">
              Take your seat <br className="hidden sm:block" />
              <em className="text-gold-bright">in the republic.</em>
            </h2>
          </div>
          <div className="lg:pb-3">
            <p className="max-w-md text-[16px] leading-relaxed text-paper/65">
              {batch?.starts_on
                ? `${batch.name} begins on ${fmtDate(batch.starts_on, { day: "numeric", month: "long", year: "numeric" })}. Apply online — no account needed — and track your application with the reference code you receive.`
                : "When the next call for applications opens it will be announced here and on our news page. Applicants never need an account."}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/apply"
                className="group inline-flex items-center gap-2 rounded-full bg-gold-bright px-7 py-4 text-[15px] font-bold text-ink transition-colors hover:bg-paper"
              >
                {batch ? `Apply for ${batch.name}` : "Go to applications"}
                <ArrowUpRight className="size-4.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link
                href="/apply/track"
                className="inline-flex items-center gap-2 rounded-full border border-paper/20 px-7 py-4 text-[15px] font-semibold text-paper transition-colors hover:border-paper/50 hover:bg-paper/5"
              >
                Track an application
              </Link>
            </div>
          </div>
        </div>
      </div>
      </HideOnPaths>

      {/* Columns */}
      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.25fr_2fr] lg:px-10">
        <div className="flex flex-col gap-7">
          <Link href="/" aria-label="MP LEAD Fellowship — home" className="w-fit rounded-md">
            <Wordmark />
          </Link>
          <p className="max-w-sm text-[14.5px] leading-relaxed text-paper/60">
            The Legislative Exposure &amp; Administrative Development Fellowship — a two-month immersion into how the Indian
            republic is run, from Parliament to the district office.
          </p>
          <address className="flex flex-col gap-3 text-[14px] text-paper/70 not-italic">
            {contact.address ? (
              <span className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-bright" aria-hidden />
                {contact.address}
              </span>
            ) : null}
            {contact.email ? (
              <a href={`mailto:${contact.email}`} className="mp-link flex w-fit gap-3 hover:text-paper">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold-bright" aria-hidden />
                {contact.email}
              </a>
            ) : null}
            {contact.phone ? (
              <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="mp-link flex w-fit gap-3 hover:text-paper">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold-bright" aria-hidden />
                {contact.phone}
              </a>
            ) : null}
            {contact.hours ? (
              <span className="flex gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-gold-bright" aria-hidden />
                {contact.hours}
              </span>
            ) : null}
            {!contact.email && !contact.phone ? (
              <Link href="/contact" className="mp-link w-fit font-semibold text-paper">
                Write to the programme office →
              </Link>
            ) : null}
          </address>
          {socials.length > 0 ? (
            <ul className="flex gap-2" aria-label="Social media">
              {socials.map((s) => (
                <li key={s.key}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`MP LEAD on ${SOCIAL_LABELS[s.key]}`}
                    className="flex size-10 items-center justify-center rounded-full border border-chamber-line text-paper/70 transition-colors hover:border-gold-bright hover:text-gold-bright"
                  >
                    <SocialIcon name={s.key} className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
          {FOOTER_COLUMNS.map((c) => (
            <nav key={c.heading} aria-label={c.heading}>
              <h3 className="eyebrow mb-5 text-paper/40">{c.heading}</h3>
              <ul className="flex flex-col gap-3">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="mp-link text-[14.5px] text-paper/75 transition-colors hover:text-paper">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      {/* Oversized mark */}
      <FooterMark>
        <div className="flex items-end justify-center gap-[3vw] px-4 select-none" aria-hidden>
          <Chakra className="mb-[1.6vw] size-[15vw] max-h-[210px] max-w-[210px] text-gold-bright/25" />
          <span className="display text-[clamp(72px,21vw,300px)] leading-[0.78] tracking-[-0.045em] text-paper/[0.09]">
            MP LEAD
          </span>
        </div>
      </FooterMark>

      {/* Bottom bar */}
      <div className="border-t border-chamber-line">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 py-7 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div className="flex flex-col gap-1.5 text-[12.5px] text-paper/45">
            <p>
              © {year} MP LEAD Fellowship. All rights reserved. <span className="hindi text-paper/60">संसद</span> · Sansad
            </p>
            <p>
              Programme photography © MP LEAD Fellowship. Architectural photographs courtesy of Wikimedia Commons
              contributors. Parliament film: interiors of the Lok Sabha and Rajya Sabha chambers.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/verify"
              className="rounded-full border border-chamber-line px-4 py-2 text-[12.5px] font-semibold text-paper/70 transition-colors hover:border-paper/40 hover:text-paper"
            >
              Verify a certificate
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-chamber-line px-4 py-2 text-[12.5px] font-semibold text-paper/70 transition-colors hover:border-paper/40 hover:text-paper"
            >
              Sign in
            </Link>
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  );
}
