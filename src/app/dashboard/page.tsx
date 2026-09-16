import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, ClipboardList, FolderKanban, UserCheck } from "lucide-react";
import { requireFellow } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Badge, Card, CardBody, CardHeader, EmptyState, Grid, PageHeader, Progress, StatTile, StatusBadge } from "@/components/dash/ui";
import { EVENT_KIND, fmtDateTime, fmtDay, fmtRelative, nowMs } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard" };

const STAGES = ["Orientation", "Training", "Workshops", "Institutions", "Field", "Mentorship", "Research", "Project", "Graduation"];

export default async function FellowHome() {
  const ctx = await requireFellow();
  const supabase = await createClient();
  const nowIso = new Date().toISOString();
  const [att, assignments, subs, project, events, notices] = await Promise.all([
    supabase.from("fellow_attendance_summary").select("*").eq("fellow_id", ctx.fellow.id).maybeSingle(),
    supabase.from("assignments").select("id, title, due_at").order("due_at"),
    supabase.from("submissions").select("assignment_id, status").eq("fellow_id", ctx.fellow.id),
    supabase.from("projects").select("id, title, status, progress, project_milestones(title, due_on, is_done, sort)").eq("fellow_id", ctx.fellow.id).maybeSingle(),
    supabase.from("events").select("id, title, kind, starts_at, venue").gte("starts_at", nowIso).order("starts_at").limit(4),
    supabase.from("announcements").select("id, title, body, category, published_at, is_pinned").order("is_pinned", { ascending: false }).order("published_at", { ascending: false }).limit(4),
  ]);

  const subBy = new Map((subs.data ?? []).map((s) => [s.assignment_id, s.status]));
  const pending = (assignments.data ?? []).filter((a) => subBy.get(a.id) !== "approved" && subBy.get(a.id) !== "submitted");
  const overdue = pending.filter((a) => a.due_at < nowIso).length;
  const pct = att.data?.percent ?? null;
  const stage = ctx.fellow.current_stage;
  const b = ctx.batch;
  const day = b?.starts_on ? Math.max(0, Math.floor((nowMs() - new Date(`${b.starts_on}T00:00:00+05:30`).getTime()) / 864e5) + 1) : null;
  const total = b?.starts_on && b?.ends_on ? Math.round((new Date(b.ends_on).getTime() - new Date(b.starts_on).getTime()) / 864e5) + 1 : null;
  const nextMilestone = (project.data?.project_milestones ?? []).filter((m) => !m.is_done).sort((x, y) => x.sort - y.sort)[0];

  return (
    <>
      <PageHeader
        eyebrow={b ? `${b.name}${day && total ? ` · Day ${Math.min(day, total)} of ${total}` : ""}` : "Fellow"}
        title={`Welcome back, ${ctx.profile.full_name.split(" ")[0]}.`}
        description={`You're in stage ${stage} of 9 — ${STAGES[stage - 1]}.${ctx.mentor ? ` Your mentor is ${ctx.mentor.full_name}.` : ""}`}
      />

      <Card className="overflow-hidden">
        <div className="chamber-pattern bg-dash-side p-6 text-white md:p-8">
          <p className="text-[12px] font-bold tracking-[0.14em] text-gold-bright uppercase">Fellowship progress</p>
          <ol className="mt-5 grid grid-cols-9 gap-1.5">
            {STAGES.map((s, i) => (
              <li key={s} className="flex flex-col gap-2">
                <span className={`h-1.5 rounded-full ${i + 1 < stage ? "bg-gold-bright" : i + 1 === stage ? "bg-white" : "bg-white/15"}`} />
                <span className={`hidden text-[11px] font-semibold md:block ${i + 1 <= stage ? "text-white" : "text-white/40"}`}>{s}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[13px] text-white/60 md:hidden">Stage {stage}: {STAGES[stage - 1]}</p>
        </div>
      </Card>

      <Grid className="mt-5 grid-cols-2 lg:grid-cols-4">
        <StatTile label="Attendance" value={pct != null ? `${pct}%` : "—"} hint={pct != null && pct < 85 ? "Below the 85% certificate threshold" : "Certificate threshold: 85%"} tone={pct != null && pct < 85 ? "warn" : "ok"} icon={<UserCheck />} href="/dashboard/attendance" />
        <StatTile label="Tasks pending" value={pending.length} hint={overdue ? `${overdue} overdue` : "Nothing overdue"} tone={overdue ? "bad" : "gold"} icon={<ClipboardList />} href="/dashboard/tasks" />
        <StatTile label="Project" value={project.data ? `${project.data.progress}%` : "—"} hint={project.data ? project.data.title : "No project yet"} tone="lok" icon={<FolderKanban />} href="/dashboard/projects" />
        <StatTile label="Upcoming" value={events.data?.length ?? 0} hint={events.data?.[0] ? `Next: ${events.data[0].title}` : "No sessions scheduled"} icon={<CalendarDays />} href="/dashboard/events" />
      </Grid>

      <Grid className="mt-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Tasks to do" action={<Link href="/dashboard/tasks" className="text-[13px] font-semibold text-lok hover:underline">All tasks</Link>} />
          {pending.length ? (
            <ul className="divide-y divide-dash-line">
              {pending.slice(0, 5).map((a) => {
                const late = a.due_at < nowIso;
                const st = subBy.get(a.id);
                return (
                  <li key={a.id} className="flex items-center justify-between gap-4 px-5 py-3.5 md:px-6">
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold">{a.title}</p>
                      <p className={`text-[12.5px] ${late ? "text-bad" : "text-ink-soft"}`}>Due {fmtDateTime(a.due_at)} · {fmtRelative(a.due_at)}</p>
                    </div>
                    {st ? <StatusBadge kind="submission" value={st} /> : <Badge tone={late ? "bad" : "warn"}>{late ? "Overdue" : "To do"}</Badge>}
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState title="You're all caught up" description="New assignments from the programme office appear here." />
          )}
        </Card>
        <Card>
          <CardHeader title="My project" />
          <CardBody>
            {project.data ? (
              <>
                <p className="serif text-[21px] leading-snug">{project.data.title}</p>
                <div className="mt-2"><StatusBadge kind="project" value={project.data.status} /></div>
                <Progress className="mt-5" value={project.data.progress} tone="lok" label="Project progress" />
                <p className="mt-2 text-[12.5px] text-ink-soft">{project.data.progress}% complete</p>
                {nextMilestone && <p className="mt-4 text-[13px]"><span className="text-ink-soft">Next milestone:</span> <strong>{nextMilestone.title}</strong>{nextMilestone.due_on ? ` · ${fmtDay(nextMilestone.due_on)}` : ""}</p>}
              </>
            ) : (
              <p className="text-[13.5px] text-ink-soft">You haven&apos;t proposed a project yet.</p>
            )}
          </CardBody>
        </Card>
      </Grid>

      <Grid className="mt-5 lg:grid-cols-2">
        <Card>
          <CardHeader title="Coming up" />
          {events.data?.length ? (
            <ul className="divide-y divide-dash-line">
              {events.data.map((e) => (
                <li key={e.id} className="flex items-center gap-4 px-5 py-3.5 md:px-6">
                  <div className="w-24 shrink-0 text-[12.5px] font-semibold text-ink-soft">{fmtDay(e.starts_at)}</div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold">{e.title}</p>
                    <p className="text-[12.5px] text-ink-soft">{e.venue ?? "Venue TBC"}</p>
                  </div>
                  <Badge tone={EVENT_KIND[e.kind]?.tone}>{EVENT_KIND[e.kind]?.label ?? e.kind}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Nothing scheduled" />
          )}
        </Card>
        <Card>
          <CardHeader title="Announcements" />
          {notices.data?.length ? (
            <ul className="divide-y divide-dash-line">
              {notices.data.map((n) => (
                <li key={n.id} className="px-5 py-3.5 md:px-6">
                  <div className="flex items-center gap-2">
                    {n.is_pinned && <Badge tone="rajya">Pinned</Badge>}
                    <p className="text-[14px] font-semibold">{n.title}</p>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[13px] text-ink-soft">{n.body}</p>
                  <p className="mt-1 text-[11.5px] text-ink-mute">{fmtRelative(n.published_at)}</p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No announcements" />
          )}
        </Card>
      </Grid>
    </>
  );
}
