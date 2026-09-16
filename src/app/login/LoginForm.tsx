"use client";

import { ActionForm, Field, Input, SubmitButton } from "@/components/dash/forms";
import { signIn } from "@/lib/auth-actions";

export function LoginForm({ next }: { next?: string }) {
  return (
    <ActionForm action={signIn} className="flex flex-col gap-4">
      {next && <input type="hidden" name="next" value={next} />}
      <Field label="Email" name="email">
        <Input name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
      </Field>
      <Field label="Password" name="password">
        <Input name="password" type="password" autoComplete="current-password" required />
      </Field>
      <SubmitButton size="lg" className="mt-2 w-full" pendingText="Signing in…">
        Sign in
      </SubmitButton>
    </ActionForm>
  );
}
