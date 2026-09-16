import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { homeFor } from "@/lib/roles";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const viewer = await getViewer();
  if (viewer) redirect(homeFor(viewer.role));
  const next = typeof sp.next === "string" ? sp.next : undefined;

  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-chamber lg:block">
        <video
          className="absolute inset-0 h-full w-full object-cover opacity-60"
          src="/media/parliament-loop.mp4"
          poster="/media/parliament-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,21,18,0.2),rgba(12,21,18,0.85))]" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link href="/" className="serif text-2xl">
            MP LEAD
          </Link>
          <div>
            <p className="hindi mb-3 text-lg text-gold-bright">संसद · Sansad</p>
            <h2 className="display max-w-lg text-[56px]">
              The fellowship, <em>from the inside.</em>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/70">
              Fellows track their journey, tasks and projects. The programme team runs selection, attendance, content and credentials — all in one place.
            </p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center px-5 py-14">
        <div className="w-full max-w-[400px]">
          <Link href="/" className="serif mb-10 block text-2xl lg:hidden">
            MP LEAD
          </Link>
          <p className="eyebrow mb-3 text-gold">Fellows &amp; programme team</p>
          <h1 className="display mb-2 text-[44px]">Sign in</h1>
          <p className="mb-8 text-[14.5px] text-ink-soft">Use the email and password the programme office sent you.</p>
          {sp.signed_out ? <p className="mb-5 rounded-lg bg-ok-soft px-3 py-2 text-[13px] text-ok">You have been signed out.</p> : null}
          <LoginForm next={next} />
          <div className="mt-6 flex items-center justify-between text-[13.5px]">
            <Link href="/forgot-password" className="font-semibold text-lok hover:underline">
              Forgot password?
            </Link>
            <Link href="/apply/track" className="text-ink-soft hover:text-ink">
              Track an application →
            </Link>
          </div>
          <p className="mt-10 border-t border-line pt-5 text-[12.5px] leading-relaxed text-ink-mute">
            Applicants don&apos;t need an account. <Link className="font-semibold text-ink underline" href="/apply">Apply here</Link> and keep your reference code.
          </p>
        </div>
      </div>
      <Image src="/media/parliament-poster.jpg" alt="" width={1} height={1} className="hidden" priority />
    </div>
  );
}
