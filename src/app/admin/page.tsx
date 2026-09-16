import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, CalendarDays, ClipboardCheck, FolderKanban, Inbox, UserCheck, Users } from "lucide-react";
import { requireAdminArea } from "@/lib/guard";
import { createClient } from "@/lib/supabase/server";
import { AreaChart, BarList, Donut, Funnel } from "@/components/dash/charts";
import { Card, CardBody, CardHeader, EmptyState, Grid, PageHeader, StatTile, StatusBadge, Table, TD, TH, THead, TR } from "@/components/dash/ui";
import { STATUS, fmtDate, fmtDateTime, fmtRelative } from "@/lib/format";

export const metadata: Metadata = { title: "Command Centre" };

type Overview = {
  fellows_total: number;
  fellows_active: number;
  applications_total: number;
  applications_new: number;
  applications_by_status: Record<string, number>;
  selected: number;
  attendance_percent: number | null;
  low_attendance: number;
  pending_submissions: number;
  projects_total: number;
  projects_by_status: Record<string, number>;
  upcoming_events: number;
  next_event: { title: string; starts_at: string; venue: string | null } | null;
  credentials_pending: number;
  credentials_issued: number;
  unassigned_applications: number;
  fellows_without_mentor: number;
  overdue_assignments: number;
  unread_contact: number;
  applications_by_state: { state: string; n: number }[];
  applications_by_day: { day: string; n: number }[];
};

export default async function CommandCentre() {
  const viewer = await requireAdminArea("/admin");
  const supabase = await createClient();
  const [{ data: raw }, { data: recent }] = await Promise.all([
    supabase.rpc("admin_overview"),
    supabase.from("applications").select("id, ref_code, full_name, state, focus_area, status, created_at").order("created_at", { ascending: false }).limit(6),
  ]);
  const o = raw as unknown as Overview | null;
  const hour = Number(new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  if (!o) {
    return (
      <>
        <PageHeader title="Command Centre" />
        <Card><EmptyState title="Overview unavailable" description="The database didn't return programme numbers. Refresh in a moment." /></Card>
      </>
    );
  }

  const by = o.applications_by_status;
  const funnel = [
    { label: "Applied", value: o.applications_total },
    { label: "Screened", value: o.applications_total - (by.submitted ?? 0) },
    { label: "Shortlisted", value: (by.shortlisted ?? 0) + (by.interview ?? 0) + (by.selected ?? 0) + (by.on_hold ?? 0) },
    { label: "Interview", value: (by.interview ?? 0) + (by.selected ?? 0) },
    { label: "Selected", value: by.selected ?? 0 },
  ];
  const alerts = [
    { n: o.unassigned_applications, text: "applications have no reviewer assigned", href: "/admin/applications" },
    { n: o.low_attendance, text: "fellows are below 85% attendance", href: "/admin/attendance" },
    { n: o.fellows_without_mentor, text: "active fellows have no mentor", href: "/admin/fellows" },
    { n: o.overdue_assignments, text: "assignments are past due with missing submissions", href: "/admin/tasks" },
    { n: o.unread_contact, text: "contact messages are unresolved", href: "/admin/communications" },
  ].filter((a) => a.n > 0);

  return (
    <>
      <PageHeader
        eyebrow={fmtDate(new Date(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        title={`${greeting}, ${viewer.profile.full_name.split(" ")[0]}.`}
        description="Everything happening across selection, the active batch and the website — live from the database."
      />

      <Grid className="grid-cols-2 lg:grid-cols-4">
        <StatTile label="Applications" value={o.applications_total} hint={`${o.applications_new} new, not yet screened`} tone="info" icon={<Inbox />} href="/admin/applications" />
        <StatTile label="Active fellows" value={o.fellows_active} hint={`${o.fellows_total} fellows in total`} tone="lok" icon={<Users />} href="/admin/fellows" />
        <StatTile label="Attendance" value={o.attendance_percent != null ? `${o.attendance_percent}%` : "—"} hint={`${o.low_attendance} below 85%`} tone={o.low_attendance ? "warn" : "ok"} icon={<UserCheck />} href="/admin/attendance" />
        <StatTile label="Pending reviews" value={o.pending_submissions} hint="Submissions awaiting a decision" tone="gold" icon={<ClipboardCheck />} href="/admin/tasks" />
        <StatTile label="Selected" value={o.selected} hint="Ready to enrol" tone="ok" href="/admin/applications?status=selected" />
        <StatTile label="Projects" value={o.projects_total} hint={`${o.projects_by_status.in_progress ?? 0} in progress`} icon={<FolderKanban />} href="/admin/projects" />
        <StatTile label="Upcoming events" value={o.upcoming_events} hint={o.next_event ? `Next: ${o.next_event.title}` : "Nothing scheduled"} icon={<CalendarDays />} href="/admin/events" />
        <StatTile label="Certificates" value={o.credentials_issued} hint={`${o.credentials_pending} awaiting issue`} tone="gold" href="/admin/certificates" />
      </Grid>

      <Grid className="mt-5 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title="Selection funnel" description="Current batch applications by furthest stage reached" />
          <CardBody><Funnel stages={funnel} /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Needs attention" description={alerts.length ? `${alerts.length} items` : "All clear"} />
          <CardBody className="flex flex-col gap-2.5">
            {alerts.length === 0 && <p className="text-[13.5px] text-ink-soft">Nothing needs action right now.</p>}
            {alerts.map((a) => (
              <Link key={a.text} href={a.href} className="flex items-start gap-3 rounded-xl bg-warn-soft px-4 py-3 text-[13.5px] text-warn hover:brightness-95">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <span><strong className="tabular">{a.n}</strong> {a.text}</span>
              </Link>
            ))}
            {o.next_event && (
              <div className="mt-2 rounded-xl border border-dash-line px-4 py-3 text-[13.5px]">
                <p className="font-bold">{o.next_event.title}</p>
                <p className="text-ink-soft">{fmtDateTime(o.next_event.starts_at)} · {o.next_event.venue ?? "Venue TBC"} · {fmtRelative(o.next_event.starts_at)}</p>
              </div>
            )}
          </CardBody>
        </Card>
      </Grid>

      <Grid className="mt-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Applications, last 30 days" />
          <CardBody>
            <AreaChart data={o.applications_by_day.map((d) => ({ label: fmtDate(d.day, { day: "numeric", month: "short", year: undefined }), value: d.n }))} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Projects by status" />
          <CardBody>
            <Donut
              centerValue={o.projects_total}
              centerLabel="projects"
              data={Object.entries(o.projects_by_status).map(([k, v]) => ({ label: STATUS.project[k]?.label ?? k, value: v }))}
            />
          </CardBody>
        </Card>
      </Grid>

      <Grid className="mt-5 lg:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardHeader title="Applications by state" />
          <CardBody>
            {o.applications_by_state.length ? <BarList data={o.applications_by_state.slice(0, 8).map((s) => ({ label: s.state, value: s.n }))} /> : <p className="text-[13.5px] text-ink-soft">No applications yet.</p>}
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Latest applications" action={<Link href="/admin/applications" className="text-[13px] font-semibold text-lok hover:underline">View all</Link>} />
          {recent?.length ? (
            <Table>
              <THead><tr><TH>Applicant</TH><TH>State</TH><TH>Status</TH><TH>Received</TH></tr></THead>
              <tbody>
                {recent.map((a) => (
                  <TR key={a.id}>
                    <TD><Link href={`/admin/applications/${a.id}`} className="font-semibold hover:underline">{a.full_name}</Link><div className="mono text-[11.5px] text-ink-mute">{a.ref_code}</div></TD>
                    <TD>{a.state}</TD>
                    <TD><StatusBadge kind="application" value={a.status} /></TD>
                    <TD className="whitespace-nowrap text-ink-soft">{fmtRelative(a.created_at)}</TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState title="No applications yet" description="They appear here the moment someone applies." />
          )}
        </Card>
      </Grid>
    </>
  );
}
