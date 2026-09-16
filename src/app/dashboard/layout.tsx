import { Shell } from "@/components/dash/Shell";
import { requireFellow } from "@/lib/auth";
import { FELLOW_NAV } from "@/lib/nav";
import { ROLE_LABEL } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: { default: "Fellow Dashboard", template: "%s · Fellow Dashboard · MP LEAD" } };

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const ctx = await requireFellow();
  const supabase = await createClient();
  const { count } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("recipient_id", ctx.id)
    .is("read_at", null);

  return (
    <Shell
      groups={FELLOW_NAV}
      area={ctx.batch ? `${ctx.batch.name} · Fellow` : "Fellow"}
      inboxHref="/dashboard/announcements?tab=messages"
      unread={count ?? 0}
      user={{ name: ctx.profile.full_name, email: ctx.email, roleLabel: ROLE_LABEL[ctx.role], avatarUrl: ctx.profile.avatar_url }}
    >
      {children}
    </Shell>
  );
}
