import { Card, EmptyState, LinkButton, PageHeader } from "@/components/dash/ui";
import { humanize } from "@/lib/format";

/** Sections of the dashboard that are still being built land here instead of a 404. */
export default async function PendingSection({ params }: PageProps<"/dashboard/[...section]">) {
  const { section } = await params;
  const name = humanize(section[0] ?? "");
  return (
    <>
      <PageHeader title={name} />
      <Card>
        <EmptyState
          title={`${name} is being built`}
          description="This part of the dashboard is in the next release. Everything on the home screen already uses live data."
          action={<LinkButton href="/dashboard">Back to the dashboard</LinkButton>}
        />
      </Card>
    </>
  );
}
