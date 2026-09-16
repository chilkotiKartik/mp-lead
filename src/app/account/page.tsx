import type { Metadata } from "next";
import { requireViewer } from "@/lib/auth";
import { ROLE_DESCRIPTION, ROLE_LABEL, homeFor } from "@/lib/roles";
import { Card, CardBody, KeyValue, LinkButton, PageHeader, Notice } from "@/components/dash/ui";
import { fmtDate } from "@/lib/format";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage({ searchParams }: PageProps<"/account">) {
  const sp = await searchParams;
  const v = await requireViewer();
  return (
    <>
      <PageHeader title="Your account" description="Sign-in details and access level." />
      {sp.missing === "fellow" && (
        <Notice tone="warn" title="No fellow record yet" className="mb-5">
          Your account has the {ROLE_LABEL[v.role]} role but isn&apos;t linked to a batch. Ask the programme office to finish your enrolment.
        </Notice>
      )}
      <Card>
        <CardBody>
          <KeyValue
            items={[
              { label: "Name", value: v.profile.full_name },
              { label: "Email", value: v.email },
              { label: "Access level", value: ROLE_LABEL[v.role] },
              { label: "Member since", value: fmtDate(v.profile.created_at) },
            ]}
          />
          <p className="mt-5 text-[13.5px] text-ink-soft">{ROLE_DESCRIPTION[v.role]}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <LinkButton href={homeFor(v.role)}>Open dashboard</LinkButton>
            <LinkButton href="/account/password" variant="outline">
              Change password
            </LinkButton>
          </div>
        </CardBody>
      </Card>
    </>
  );
}
