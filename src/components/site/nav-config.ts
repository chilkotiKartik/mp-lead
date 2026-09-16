/** Public-site navigation. Single source for header, mobile menu and footer. */

export type SiteLink = { href: string; label: string; image?: string; note?: string };

export const PRIMARY_LINKS: SiteLink[] = [
  { href: "/fellowship", label: "Fellowship", image: "/media/frames/lok-sabha-chamber.jpg", note: "Tracks, eligibility, selection" },
  { href: "/journey", label: "Journey", image: "/images/mplead-founder-address.jpg", note: "Nine stages, eight weeks" },
  { href: "/institutions", label: "Institutions", image: "/media/frames/rajya-sabha-hemicycle.jpg", note: "Parliament, ministries, offices" },
  { href: "/fellows", label: "Fellows", image: "/images/mplead-auditorium.jpg", note: "The cohort" },
  { href: "/projects", label: "Projects", image: "/images/mplead-fellow-speaking.jpg", note: "Field research" },
  { href: "/events", label: "Events", image: "/images/mplead-officials-panel.jpg", note: "Workshops and visits" },
  { href: "/stories", label: "Stories", image: "/images/mplead-fellows-listening.jpg", note: "Dispatches from fellows" },
];

export const MORE_LINKS: SiteLink[] = [
  { href: "/about", label: "About", note: "Mission and how the programme runs" },
  { href: "/news", label: "News & Media", note: "Announcements, press, coverage" },
  { href: "/alumni", label: "Alumni", note: "Where fellows go next" },
  { href: "/faq", label: "FAQ", note: "Eligibility, fees, selection" },
  { href: "/contact", label: "Contact", note: "Write to the programme office" },
  { href: "/verify", label: "Verify a certificate", note: "Check a credential ID" },
  { href: "/apply/track", label: "Track application", note: "Use your reference code" },
];

/** Routes whose first section is a dark, full-bleed hero (header starts transparent). */
export const DARK_HERO_ROUTES = ["/", "/fellowship", "/institutions", "/journey", "/about"];

/** Every public page opens on a dark hero band, so the header starts light-on-dark everywhere. */
export function isDarkHeroRoute(pathname: string | null) {
  return Boolean(pathname);
}

export function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

export const FOOTER_COLUMNS: { heading: string; links: SiteLink[] }[] = [
  {
    heading: "Programme",
    links: [
      { href: "/fellowship", label: "The fellowship" },
      { href: "/journey", label: "The journey" },
      { href: "/institutions", label: "Institutions" },
      { href: "/about", label: "About" },
    ],
  },
  {
    heading: "Community",
    links: [
      { href: "/fellows", label: "Fellows" },
      { href: "/alumni", label: "Alumni" },
      { href: "/projects", label: "Field projects" },
      { href: "/stories", label: "Stories" },
    ],
  },
  {
    heading: "Updates",
    links: [
      { href: "/events", label: "Events" },
      { href: "/news", label: "News & Media" },
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    heading: "Services",
    links: [
      { href: "/apply", label: "Apply" },
      { href: "/apply/track", label: "Track application" },
      { href: "/verify", label: "Verify a certificate" },
      { href: "/login", label: "Sign in" },
    ],
  },
];
