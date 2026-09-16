"use client";

import { ActionForm, Field, Input, SubmitButton } from "@/components/dash/forms";
import { changePassword } from "@/lib/auth-actions";

export function PasswordForm({ redirectTo }: { redirectTo: string }) {
  return (
    <ActionForm action={changePassword} successRedirect={redirectTo} className="flex max-w-sm flex-col gap-4">
      <Field label="New password" name="password" hint="At least 10 characters.">
        <Input name="password" type="password" autoComplete="new-password" required minLength={10} />
      </Field>
      <Field label="Confirm new password" name="confirm">
        <Input name="confirm" type="password" autoComplete="new-password" required />
      </Field>
      <SubmitButton pendingText="Saving…">Save password</SubmitButton>
    </ActionForm>
  );
}
