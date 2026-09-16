import type { AppRole } from "@/lib/supabase/types";

export const ROLE_LABEL: Record<AppRole, string> = {
  super_admin: "Super Admin",
  fellowship_admin: "Fellowship Admin",
  pr_admin: "PR Admin",
  mentor: "Mentor",
  reviewer: "Reviewer",
  fellow: "Fellow",
  alumni: "Alumni",
  applicant: "Applicant",
};

export const ROLE_DESCRIPTION: Record<AppRole, string> = {
  super_admin: "Full access to every module and user management.",
  fellowship_admin: "Fellows, batches, applications, assignments, attendance and credentials.",
  pr_admin: "Website content, news, press, gallery, media coverage and social posts.",
  mentor: "Assigned fellows, their projects, sessions and submissions.",
  reviewer: "Applications, interview scoring and project submissions.",
  fellow: "Their own dashboard and programme resources.",
  alumni: "Alumni profile, network and past fellowship records.",
  applicant: "Application status only.",
};

export const TEAM_ROLES: AppRole[] = ["super_admin", "fellowship_admin", "pr_admin", "mentor", "reviewer"];
export const ADMIN_ROLES: AppRole[] = ["super_admin", "fellowship_admin"];
export const PR_ROLES: AppRole[] = ["super_admin", "pr_admin"];
export const FELLOW_ROLES: AppRole[] = ["fellow", "alumni"];

export const isTeam = (r?: AppRole | null) => !!r && TEAM_ROLES.includes(r);
export const isAdmin = (r?: AppRole | null) => !!r && ADMIN_ROLES.includes(r);
export const isPr = (r?: AppRole | null) => !!r && PR_ROLES.includes(r);

/** Where a user lands after signing in. */
export function homeFor(role?: AppRole | null) {
  if (!role) return "/login";
  if (isTeam(role)) return "/admin";
  if (FELLOW_ROLES.includes(role)) return "/dashboard";
  return "/apply/track";
}
