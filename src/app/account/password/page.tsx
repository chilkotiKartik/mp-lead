import type { Metadata } from "next";
import { Card, CardBody, Notice, PageHeader } from "@/components/dash/ui";
import { PasswordForm } from "./PasswordForm";
import { requireViewer } from "@/lib/auth";
import { homeFor } from "@/lib/roles";

export const metadata: Metadata = { title: "Change password" };

export default async function PasswordPage({ searchParams }: PageProps<"/account/password">) {
  const sp = await searchParams;
  const v = await requireViewer();
  return (
    <>
      <PageHeader title="Change password" back={{ href: "/account", label: "Account" }} />
      {(sp.first || v.profile.must_change_password) && (
        <Notice tone="gold" title="Choose your own password" className="mb-5">
          You signed in with a temporary password. Set a new one to continue.
        </Notice>
      )}
      <Card>
        <CardBody>
          <PasswordForm redirectTo={homeFor(v.role)} />
        </CardBody>
      </Card>
    </>
  );
}
