import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/fraunces/opsz-italic.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import "@fontsource/tiro-devanagari-hindi/devanagari-400.css";
import "./globals.css";
import { Toaster } from "sonner";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "MP LEAD — Legislative Exposure & Administrative Development Fellowship",
    template: "%s · MP LEAD",
  },
  description:
    "A two-month immersion into Parliament, ministries and districts — training, mentorship and a real field project for India's most driven young minds.",
  openGraph: {
    type: "website",
    siteName: "MP LEAD Fellowship",
    images: ["/media/parliament-poster.jpg"],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0c1512",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className="h-full antialiased">
      <body className="min-h-full">
        <MotionProvider>{children}</MotionProvider>
        <Toaster
          position="bottom-right"
          toastOptions={{
            classNames: {
              toast: "!rounded-xl !border-dash-line !font-sans !shadow-lg",
              title: "!font-semibold",
            },
          }}
        />
      </body>
    </html>
  );
}
