import type { Metadata } from "next";
import Link from "next/link";
import { ForgotForm } from "./ForgotForm";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-5">
      <div className="w-full max-w-[400px]">
        <Link href="/login" className="mb-8 inline-block text-[13.5px] font-semibold text-ink-soft hover:text-ink">
          ← Back to sign in
        </Link>
        <h1 className="display mb-2 text-[40px]">Reset your password</h1>
        <p className="mb-7 text-[14.5px] text-ink-soft">We&apos;ll email you a link to choose a new password.</p>
        <ForgotForm />
      </div>
    </div>
  );
}
