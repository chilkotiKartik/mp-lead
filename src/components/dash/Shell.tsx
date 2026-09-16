"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Award, BarChart3, BookOpen, Bell, CalendarDays, Camera, ClipboardList, FolderKanban, Globe2, GraduationCap,
  Home, Inbox, Layers, LibraryBig, ListChecks, LogOut, Mail, Megaphone, Menu, MessageSquareHeart, Route,
  Settings, ShieldCheck, UserCheck, UserRound, Users, UsersRound, X, ArrowUpRight, KeyRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { NavGroup, NavIcon } from "@/lib/nav";
import { Avatar } from "./ui";
import { signOut } from "@/lib/auth-actions";

const ICONS: Record<NavIcon, React.ComponentType<{ className?: string }>> = {
  home: Home, user: UserRound, route: Route, tasks: ListChecks, project: FolderKanban, attendance: UserCheck,
  calendar: CalendarDays, mentor: MessageSquareHeart, library: LibraryBig, megaphone: Megaphone,
  feedback: MessageSquareHeart, award: Award, users: Users, inbox: Inbox, fellows: UsersRound, layers: Layers,
  book: BookOpen, globe: Globe2, camera: Camera, graduation: GraduationCap, mail: Mail, chart: BarChart3,
  shield: ShieldCheck, settings: Settings, clipboard: ClipboardList,
};

function isActive(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

function Emblem() {
  // A stylised 24-spoke chakra — the programme's mark inside the dashboards.
  return (
    <svg viewBox="0 0 40 40" className="size-8" aria-hidden>
      <circle cx="20" cy="20" r="18" fill="none" stroke="var(--gold-bright)" strokeWidth="1.6" />
      <circle cx="20" cy="20" r="3" fill="var(--gold-bright)" />
      {Array.from({ length: 24 }).map((_, i) => {
        const a = (i * Math.PI * 2) / 24;
        return (
          <line key={i} x1={(20 + Math.cos(a) * 4.5).toFixed(3)} y1={(20 + Math.sin(a) * 4.5).toFixed(3)} x2={(20 + Math.cos(a) * 16).toFixed(3)} y2={(20 + Math.sin(a) * 16).toFixed(3)} stroke="var(--gold-bright)" strokeWidth="0.9" opacity="0.85" />
        );
      })}
    </svg>
  );
}

function SideNav({ groups, pathname, onNavigate }: { groups: NavGroup[]; pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-6" aria-label="Dashboard">
      {groups.map((g) => (
        <div key={g.label}>
          <div className="mb-2 px-3 text-[10.5px] font-bold tracking-[0.18em] text-white/35 uppercase">{g.label}</div>
          <ul className="flex flex-col gap-0.5">
            {g.items.map((item) => {
              const Icon = ICONS[item.icon];
              const active = isActive(pathname, item.href, item.exact);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] font-semibold transition-colors",
                      active ? "bg-white/[0.07] text-white" : "text-white/60 hover:bg-white/[0.04] hover:text-white",
                    )}
                  >
                    {active && (
                      <motion.span layoutId="nav-active" className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-gold-bright" transition={{ type: "spring", stiffness: 500, damping: 40 }} />
                    )}
                    <Icon className={cn("size-[17px] shrink-0", active ? "text-gold-bright" : "text-white/45 group-hover:text-white/80")} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export type ShellUser = { name: string; email: string; roleLabel: string; avatarUrl?: string | null };

export function Shell({
  groups,
  user,
  area,
  unread = 0,
  inboxHref,
  children,
}: {
  groups: NavGroup[];
  user: ShellUser;
  area: string;
  unread?: number;
  inboxHref: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const sidebar = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-3 px-3 pt-1 pb-7" onClick={onNavigate}>
        <Emblem />
        <span className="leading-tight">
          <span className="serif block text-[19px] font-[450] text-white">MP LEAD</span>
          <span className="block text-[10.5px] font-bold tracking-[0.16em] text-gold-bright/80 uppercase">{area}</span>
        </span>
      </Link>
      <div className="dash-scroll -mx-2 flex-1 overflow-y-auto px-2 pb-6 [scrollbar-color:#2a3a33_transparent]">
        <SideNav groups={groups} pathname={pathname} onNavigate={onNavigate} />
      </div>
      <div className="mt-2 border-t border-white/10 pt-4">
        <Link href="/" className="flex items-center justify-between rounded-lg px-3 py-2 text-[12.5px] font-semibold text-white/55 hover:text-white">
          View public website <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-dash-bg text-ink">
      {/* desktop sidebar */}
      <aside className="chamber-pattern fixed inset-y-0 left-0 z-30 hidden w-[264px] bg-dash-side px-4 py-6 lg:block">{sidebar()}</aside>

      {/* mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-[#0c1512]/60 backdrop-blur-[2px] lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              className="chamber-pattern fixed inset-y-0 left-0 z-50 w-[min(300px,86vw)] bg-dash-side px-4 py-5 lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute top-4 right-3 rounded-lg p-2 text-white/70 hover:bg-white/10">
                <X className="size-5" />
              </button>
              {sidebar(() => setOpen(false))}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-dash-line bg-dash-bg/85 px-4 backdrop-blur-md md:px-8">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="-ml-1 rounded-lg p-2 text-ink hover:bg-black/5 lg:hidden">
            <Menu className="size-5" />
          </button>
          <span className="serif text-[18px] lg:hidden">MP LEAD</span>
          <div className="flex-1" />
          <Link href={inboxHref} aria-label={`Messages${unread ? `, ${unread} unread` : ""}`} className="relative rounded-lg p-2 text-ink-soft hover:bg-black/5 hover:text-ink">
            <Bell className="size-5" />
            {unread > 0 && (
              <span className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-rajya px-1 text-[10px] leading-4 font-bold text-white tabular">{unread > 9 ? "9+" : unread}</span>
            )}
          </Link>
          <div className="relative">
            <button onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-haspopup="menu" className="flex items-center gap-2.5 rounded-xl py-1 pr-2 pl-1 hover:bg-black/5">
              <Avatar name={user.name} src={user.avatarUrl} size={34} />
              <span className="hidden text-left leading-tight sm:block">
                <span className="block max-w-[160px] truncate text-[13.5px] font-bold">{user.name}</span>
                <span className="block text-[11.5px] text-ink-soft">{user.roleLabel}</span>
              </span>
            </button>
            <AnimatePresence>
              {menu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 z-20 mt-2 w-60 overflow-hidden rounded-xl border border-dash-line bg-white shadow-xl"
                  >
                    <div className="border-b border-dash-line px-4 py-3">
                      <div className="truncate text-[13.5px] font-bold">{user.name}</div>
                      <div className="truncate text-[12px] text-ink-soft">{user.email}</div>
                    </div>
                    <Link role="menuitem" href="/account" onClick={() => setMenu(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-[13.5px] hover:bg-[#faf9f6]">
                      <UserRound className="size-4 text-ink-soft" /> Account
                    </Link>
                    <Link role="menuitem" href="/account/password" onClick={() => setMenu(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-[13.5px] hover:bg-[#faf9f6]">
                      <KeyRound className="size-4 text-ink-soft" /> Change password
                    </Link>
                    <form action={signOut}>
                      <button role="menuitem" className="flex w-full items-center gap-2.5 border-t border-dash-line px-4 py-2.5 text-left text-[13.5px] text-bad hover:bg-bad-soft/50">
                        <LogOut className="size-4" /> Sign out
                      </button>
                    </form>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1320px] px-4 py-7 md:px-8 md:py-9">{children}</main>
      </div>
    </div>
  );
}
