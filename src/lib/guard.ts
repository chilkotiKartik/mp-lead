import "server-only";
import { requireViewer, type Viewer } from "@/lib/auth";
import { rolesForAdminPath } from "@/lib/nav";
import type { AppRole } from "@/lib/supabase/types";
import { TEAM_ROLES } from "@/lib/roles";

/**
 * Guard for an admin page or server action. Uses the same role list as the
 * sidebar for that path, unless explicit roles are passed.
 *   const viewer = await requireAdminArea("/admin/applications");
 */
export async function requireAdminArea(path: string, roles?: AppRole[]): Promise<Viewer> {
  return requireViewer(roles ?? rolesForAdminPath(path) ?? TEAM_ROLES);
}
