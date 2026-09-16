"use client";

import { ActionForm, Field, Input, SubmitButton } from "@/components/dash/forms";
import { requestPasswordReset } from "@/lib/auth-actions";

export function ForgotForm() {
  return (
    <ActionForm action={requestPasswordReset} className="flex flex-col gap-4" resetOnSuccess>
      <Field label="Email" name="email">
        <Input name="email" type="email" autoComplete="email" required />
      </Field>
      <SubmitButton size="lg" pendingText="Sending…">
        Send reset link
      </SubmitButton>
    </ActionForm>
  );
}
