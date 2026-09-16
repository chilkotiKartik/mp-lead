"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { Chakra, Wordmark } from "./brand";
import { MORE_LINKS, PRIMARY_LINKS, isActive, isDarkHeroRoute } from "./nav-config";
import { lockScroll } from "./lenis-store";
import { EASE_OUT } from "./gsap";

type Batch = { name: string; code: string } | null;

export function HeaderClient({ batch }: { batch: Batch }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  // Close menus whenever the route changes (state adjusted during render).
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenuOpen(false);
    setMoreOpen(false);
  }

  // Solid-on-scroll and hide-on-scroll-down.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - last) > 6) {
        setHidden(y > 480 && y > last);
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // "More" menu: close on outside click and Escape.
  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: PointerEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMoreOpen(false);
        moreRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    toggleRef.current?.focus();
  }, []);

  // Mobile menu: scroll lock + Escape.
  useEffect(() => {
    if (!menuOpen) return;
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      lockScroll(false);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, closeMenu]);

  // Close the mobile menu if the viewport grows past the breakpoint.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    const onChange = () => mq.matches && setMenuOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const overDark = isDarkHeroRoute(pathname) && !scrolled;
  const light = overDark || menuOpen; // light text on dark ground
  const solid = scrolled && !menuOpen;
  const moreActive = MORE_LINKS.some((l) => isActive(pathname, l.href));

  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-[70] -translate-y-24 rounded-full bg-ink px-5 py-3 text-[13px] font-semibold text-paper shadow-lg transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,color,box-shadow,backdrop-filter] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          hidden && !menuOpen && !moreOpen ? "-translate-y-full" : "translate-y-0"
        } ${
          solid
            ? "bg-paper/88 text-ink shadow-[0_1px_0_var(--line)] backdrop-blur-xl backdrop-saturate-150"
            : light
              ? "bg-transparent text-paper"
              : "bg-paper/0 text-ink"
        }`}
      >
        {/* Hairline gradient that fades in over dark heroes for legibility */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-chamber/70 to-transparent transition-opacity duration-500 ${
            overDark && !menuOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          className={`mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-4 transition-[height] duration-500 sm:px-6 lg:px-10 ${
            solid ? "h-16" : "h-[76px]"
          }`}
        >
          <Link
            href="/"
            aria-label="MP LEAD Fellowship — home"
            className="group relative z-10 rounded-md"
            onClick={() => setMenuOpen(false)}
          >
            <Wordmark className="[&_svg]:transition-transform [&_svg]:duration-700 group-hover:[&_svg]:rotate-[75deg]" />
          </Link>

          <nav aria-label="Primary" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {PRIMARY_LINKS.map((l) => {
                const active = isActive(pathname, l.href);
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={active ? "page" : undefined}
                      className={`group relative block rounded-full px-3.5 py-2 text-[13.5px] font-semibold tracking-[0.01em] transition-colors ${
                        active ? "" : light ? "text-paper/75 hover:text-paper" : "text-ink/65 hover:text-ink"
                      }`}
                    >
                      {l.label}
                      <span
                        aria-hidden
                        className={`absolute bottom-0.5 left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-gold-bright transition-all duration-300 ${
                          active ? "opacity-100" : "opacity-0 group-hover:opacity-60"
                        }`}
                      />
                    </Link>
                  </li>
                );
              })}
              <li>
                <div ref={moreRef} className="relative" onMouseLeave={() => setMoreOpen(false)}>
                  <button
                    type="button"
                    aria-expanded={moreOpen}
                    aria-controls="more-menu"
                    onClick={() => setMoreOpen((o) => !o)}
                    onMouseEnter={() => setMoreOpen(true)}
                    className={`flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-2 text-[13.5px] font-semibold transition-colors ${
                      moreActive || moreOpen ? "" : light ? "text-paper/75 hover:text-paper" : "text-ink/65 hover:text-ink"
                    }`}
                  >
                    More
                    <ChevronDown className={`size-3.5 transition-transform duration-300 ${moreOpen ? "rotate-180" : ""}`} />
                  </button>
                  <AnimatePresence>
                    {moreOpen && (
                      <motion.div
                        id="more-menu"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.28, ease: EASE_OUT }}
                        className="absolute top-full right-0 w-[560px] pt-3"
                      >
                        <div className="grid grid-cols-[1fr_200px] overflow-hidden rounded-2xl border border-line bg-card text-ink shadow-[0_30px_80px_-20px_rgba(12,21,18,0.35)]">
                          <ul className="p-2.5">
                            {MORE_LINKS.map((l) => {
                              const active = isActive(pathname, l.href);
                              return (
                                <li key={l.href}>
                                  <Link
                                    href={l.href}
                                    aria-current={active ? "page" : undefined}
                                    onClick={() => setMoreOpen(false)}
                                    className="group flex items-center justify-between gap-4 rounded-xl px-3.5 py-2.5 transition-colors hover:bg-paper focus-visible:bg-paper"
                                  >
                                    <span>
                                      <span className={`block text-[14px] font-semibold ${active ? "text-lok" : ""}`}>{l.label}</span>
                                      <span className="block text-[12px] text-ink-mute">{l.note}</span>
                                    </span>
                                    <ArrowUpRight className="size-4 shrink-0 text-ink-mute opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                          <Link
                            href="/apply"
                            onClick={() => setMoreOpen(false)}
                            className="group relative flex flex-col justify-end overflow-hidden bg-chamber p-5 text-paper"
                          >
                            <Image
                              src="/media/frames/lok-sabha-chakra.jpg"
                              alt=""
                              fill
                              sizes="200px"
                              className="object-cover opacity-45 transition-transform duration-700 group-hover:scale-110"
                            />
                            <span className="absolute inset-0 bg-linear-to-t from-chamber via-chamber/60 to-transparent" />
                            <span className="relative">
                              <span className="eyebrow block text-gold-bright">{batch ? `${batch.name}` : "Applications"}</span>
                              <span className="serif mt-2 block text-[22px] leading-tight">
                                {batch ? "Applications are open" : "Register your interest"}
                              </span>
                              <span className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-paper/80 group-hover:text-paper">
                                {batch ? "Start an application" : "Go to Apply"} <ArrowUpRight className="size-3.5" />
                              </span>
                            </span>
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </li>
            </ul>
          </nav>

          <div className="relative z-10 flex items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/login"
              className={`hidden rounded-full px-4 py-2.5 text-[13.5px] font-semibold transition-colors sm:block ${
                light ? "text-paper/80 hover:text-paper" : "text-ink/70 hover:text-ink"
              }`}
            >
              Sign in
            </Link>
            <Link
              href="/apply"
              onClick={() => setMenuOpen(false)}
              className={`group inline-flex items-center gap-1.5 rounded-full py-2.5 pr-4 pl-5 text-[13.5px] font-bold transition-all duration-300 ${
                light
                  ? "bg-paper text-ink hover:bg-gold-bright"
                  : "bg-ink text-paper hover:bg-lok"
              }`}
            >
              Apply
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className={`flex size-11 cursor-pointer items-center justify-center rounded-full border transition-colors xl:hidden ${
                light ? "border-paper/25 hover:bg-paper/10" : "border-ink/15 hover:bg-ink/5"
              }`}
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && <MobileMenu pathname={pathname} batch={batch} onClose={closeMenu} onNavigate={() => setMenuOpen(false)} />}
      </AnimatePresence>
    </>
  );
}

function MobileMenu({
  pathname,
  batch,
  onClose,
  onNavigate,
}: {
  pathname: string | null;
  batch: Batch;
  onClose: () => void;
  onNavigate: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState(
    () => PRIMARY_LINKS.find((l) => isActive(pathname, l.href))?.image ?? PRIMARY_LINKS[0].image!,
  );

  // Focus the first link and keep Tab inside the dialog.
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const first = root.querySelector<HTMLElement>("a[href]");
    first?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const toggle = document.querySelector<HTMLElement>('[aria-controls="mobile-menu"]');
      const items = [...root.querySelectorAll<HTMLElement>("a[href], button")];
      if (toggle) items.unshift(toggle);
      const idx = items.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && idx <= 0) {
        e.preventDefault();
        items[items.length - 1]?.focus();
      } else if (!e.shiftKey && idx === items.length - 1) {
        e.preventDefault();
        items[0]?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <motion.div
      ref={ref}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      data-lenis-prevent
      className="fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-chamber text-paper xl:hidden"
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      animate={{ clipPath: "inset(0 0 0% 0)" }}
      exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.5, ease: [0.76, 0, 0.24, 1], delay: 0.05 } }}
      transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
    >
      <div aria-hidden className="chamber-pattern pointer-events-none absolute inset-0 opacity-70" />
      <Chakra aria-hidden className="mp-spin-slow pointer-events-none absolute -right-40 -bottom-40 size-[520px] text-paper/[0.04]" />

      <div className="relative mx-auto grid min-h-full max-w-[1440px] gap-10 px-4 pt-28 pb-10 sm:px-6 lg:grid-cols-[1fr_380px] lg:px-10">
        <nav aria-label="Menu" className="flex flex-col">
          <p className="eyebrow mb-4 text-gold-bright/80">Explore</p>
          <ul>
            {PRIMARY_LINKS.map((l, i) => {
              const active = isActive(pathname, l.href);
              return (
                <motion.li
                  key={l.href}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.7, delay: 0.18 + i * 0.05, ease: EASE_OUT }}
                >
                  <Link
                    href={l.href}
                    onClick={onNavigate}
                    onMouseEnter={() => l.image && setPreview(l.image)}
                    onFocus={() => l.image && setPreview(l.image)}
                    aria-current={active ? "page" : undefined}
                    className="group flex items-center gap-4 border-b border-chamber-line py-3 sm:py-3.5"
                  >
                    <span className="mono w-6 shrink-0 text-[11px] text-gold-bright/70">{String(i + 1).padStart(2, "0")}</span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`display block text-[clamp(30px,8.5vw,52px)] leading-[1.02] transition-[color,transform] duration-300 group-hover:translate-x-1.5 ${
                          active ? "text-gold-bright italic" : ""
                        }`}
                      >
                        {l.label}
                      </span>
                      <span className="mt-0.5 block text-[12px] text-paper/45">{l.note}</span>
                    </span>
                    {l.image ? (
                      <span className="relative size-14 shrink-0 overflow-hidden rounded-lg sm:size-16 lg:hidden">
                        <Image src={l.image} alt="" fill sizes="64px" className="object-cover opacity-80" />
                      </span>
                    ) : null}
                  </Link>
                </motion.li>
              );
            })}
          </ul>
        </nav>

        <motion.div
          className="flex flex-col gap-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          transition={{ duration: 0.6, delay: 0.45 }}
        >
          <div className="relative hidden aspect-[4/5] overflow-hidden rounded-2xl lg:block">
            <AnimatePresence mode="popLayout">
              <motion.div
                key={preview}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: EASE_OUT }}
              >
                <Image src={preview} alt="" fill sizes="380px" className="object-cover" />
              </motion.div>
            </AnimatePresence>
            <span className="absolute inset-0 bg-linear-to-t from-chamber/80 to-transparent" />
            <span className="hindi absolute bottom-5 left-5 text-[40px] leading-none text-paper/90">संसद</span>
          </div>

          <div>
            <p className="eyebrow mb-3 text-gold-bright/80">More</p>
            <ul className="grid grid-cols-2 gap-x-4">
              {MORE_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={onNavigate}
                    aria-current={isActive(pathname, l.href) ? "page" : undefined}
                    className="block border-b border-chamber-line py-2.5 text-[14.5px] font-medium text-paper/80 transition-colors hover:text-paper aria-[current=page]:text-gold-bright"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-chamber-line bg-chamber-2 p-5">
            <p className="flex items-center gap-2.5 text-[13px] text-paper/70">
              <span className={`mp-live size-2 rounded-full ${batch ? "bg-gold-bright" : "bg-paper/40"}`} />
              {batch ? `${batch.name} — applications open` : "Applications are currently closed"}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/login"
                onClick={onNavigate}
                className="rounded-full border border-paper/20 px-4 py-3 text-center text-[14px] font-semibold transition-colors hover:bg-paper/10"
              >
                Sign in
              </Link>
              <Link
                href="/apply"
                onClick={onNavigate}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-gold-bright px-4 py-3 text-[14px] font-bold text-ink transition-colors hover:bg-paper"
              >
                Apply <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="self-start text-[13px] font-semibold text-paper/50 underline-offset-4 hover:text-paper hover:underline"
          >
            Close menu
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
