import { Shell } from "@/components/dash/Shell";
import { requireViewer } from "@/lib/auth";
import { ADMIN_NAV, navFor } from "@/lib/nav";
import { ROLE_LABEL, TEAM_ROLES } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: { default: "Admin", template: "%s · Admin · MP LEAD" } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const viewer = await requireViewer(TEAM_ROLES);
  const supabase = await createClient();
  const { count } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("recipient_id", viewer.id)
    .is("read_at", null);

  return (
    <Shell
      groups={navFor(ADMIN_NAV, viewer.role)}
      area={ROLE_LABEL[viewer.role]}
      inboxHref="/admin/communications"
      unread={count ?? 0}
      user={{ name: viewer.profile.full_name, email: viewer.email, roleLabel: ROLE_LABEL[viewer.role], avatarUrl: viewer.profile.avatar_url }}
    >
      {children}
    </Shell>
  );
}
