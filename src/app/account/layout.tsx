import Link from "next/link";
import { requireViewer } from "@/lib/auth";
import { homeFor } from "@/lib/roles";

export default async function AccountLayout({ children }: LayoutProps<"/account">) {
  const viewer = await requireViewer();
  return (
    <div className="min-h-screen bg-dash-bg">
      <header className="flex h-16 items-center justify-between border-b border-dash-line bg-white px-5 md:px-8">
        <Link href="/" className="serif text-xl">
          MP LEAD
        </Link>
        <Link href={homeFor(viewer.role)} className="text-[13.5px] font-semibold text-lok hover:underline">
          Go to my dashboard →
        </Link>
      </header>
      <main className="mx-auto max-w-2xl px-5 py-10">{children}</main>
    </div>
  );
}
