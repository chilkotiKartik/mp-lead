import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import { Assistant } from "@/components/site/Assistant";

/** Public website chrome: header, footer, smooth scrolling and film grain. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grain flex min-h-screen flex-col bg-paper text-ink">
      <SmoothScroll />
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <Assistant />
    </div>
  );
}
