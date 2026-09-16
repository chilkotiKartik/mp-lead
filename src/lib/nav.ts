import type { AppRole } from "@/lib/supabase/types";

/** Icon keys resolve to lucide icons inside the client Shell. */
export type NavIcon =
  | "home" | "user" | "route" | "tasks" | "project" | "attendance" | "calendar" | "mentor" | "library"
  | "megaphone" | "feedback" | "award" | "users" | "inbox" | "fellows" | "layers" | "book" | "globe"
  | "camera" | "graduation" | "mail" | "chart" | "shield" | "settings" | "clipboard";

export type NavItem = { href: string; label: string; icon: NavIcon; roles?: AppRole[]; exact?: boolean };
export type NavGroup = { label: string; items: NavItem[] };

export const FELLOW_NAV: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: "home", exact: true },
      { href: "/dashboard/profile", label: "My Profile", icon: "user" },
      { href: "/dashboard/fellowship", label: "My Fellowship", icon: "route" },
    ],
  },
  {
    label: "Work",
    items: [
      { href: "/dashboard/tasks", label: "Tasks", icon: "tasks" },
      { href: "/dashboard/projects", label: "Projects", icon: "project" },
      { href: "/dashboard/resources", label: "Resources", icon: "library" },
    ],
  },
  {
    label: "Programme",
    items: [
      { href: "/dashboard/attendance", label: "Attendance", icon: "attendance" },
      { href: "/dashboard/events", label: "Events", icon: "calendar" },
      { href: "/dashboard/mentorship", label: "Mentorship", icon: "mentor" },
      { href: "/dashboard/announcements", label: "Announcements", icon: "megaphone" },
    ],
  },
  {
    label: "You",
    items: [
      { href: "/dashboard/feedback", label: "Feedback", icon: "feedback" },
      { href: "/dashboard/certificates", label: "Certificate & LOR", icon: "award" },
      { href: "/dashboard/community", label: "Fellow Directory", icon: "users" },
    ],
  },
];

const A: AppRole[] = ["super_admin", "fellowship_admin"];
const ALL_TEAM: AppRole[] = ["super_admin", "fellowship_admin", "pr_admin", "mentor", "reviewer"];

export const ADMIN_NAV: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: "home", exact: true, roles: ALL_TEAM },
      { href: "/admin/reports", label: "Reports", icon: "chart", roles: [...A, "pr_admin"] },
    ],
  },
  {
    label: "Selection",
    items: [{ href: "/admin/applications", label: "Applications", icon: "inbox", roles: [...A, "reviewer"] }],
  },
  {
    label: "Programme",
    items: [
      { href: "/admin/fellows", label: "Fellows", icon: "fellows", roles: [...A, "mentor"] },
      { href: "/admin/batches", label: "Batches", icon: "layers", roles: A },
      { href: "/admin/curriculum", label: "Curriculum", icon: "book", roles: A },
      { href: "/admin/attendance", label: "Attendance", icon: "attendance", roles: A },
      { href: "/admin/tasks", label: "Tasks", icon: "tasks", roles: [...A, "mentor", "reviewer"] },
      { href: "/admin/projects", label: "Projects", icon: "project", roles: ALL_TEAM },
      { href: "/admin/mentors", label: "Mentors", icon: "mentor", roles: [...A, "mentor"] },
      { href: "/admin/events", label: "Events", icon: "calendar", roles: [...A, "pr_admin"] },
    ],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/content", label: "Website CMS", icon: "globe", roles: ["super_admin", "pr_admin"] },
      { href: "/admin/media", label: "Media & PR", icon: "camera", roles: ["super_admin", "pr_admin"] },
    ],
  },
  {
    label: "People",
    items: [
      { href: "/admin/certificates", label: "Certificates & LOR", icon: "award", roles: A },
      { href: "/admin/alumni", label: "Alumni", icon: "graduation", roles: A },
      { href: "/admin/communications", label: "Communications", icon: "mail", roles: [...A, "pr_admin"] },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/admin/users", label: "Users & Permissions", icon: "shield", roles: A },
      { href: "/admin/settings", label: "Settings", icon: "settings", roles: ["super_admin"] },
    ],
  },
];

export function navFor(groups: NavGroup[], role: AppRole): NavGroup[] {
  return groups
    .map((g) => ({ ...g, items: g.items.filter((i) => !i.roles || i.roles.includes(role)) }))
    .filter((g) => g.items.length > 0);
}

/** Server-side guard helper: roles allowed for an admin path prefix. */
export function rolesForAdminPath(path: string): AppRole[] | undefined {
  const items = ADMIN_NAV.flatMap((g) => g.items).filter((i) => !i.exact && path.startsWith(i.href));
  items.sort((a, b) => b.href.length - a.href.length);
  return items[0]?.roles;
}
