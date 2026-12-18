import type { Metadata, Viewport } from "next";
import { Figtree, Noto_Naskh_Arabic } from "next/font/google";
import { Providers } from "@/components/common/providers";
import "./globals.css";

const sans = Figtree({ variable: "--font-figtree", subsets: ["latin"], weight: ["400", "500", "600", "700", "800", "900"] });
const naskh = Noto_Naskh_Arabic({ variable: "--font-naskh", subsets: ["arabic"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "Career Compass | Personal AI Career Counsellor",
  description: "Discover the career paths that match your interests, strengths and ambitions, and get a personalised roadmap powered by AI.",
  icons: { icon: "/icon.svg" },
};
export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: dark)", color: "#0f0a1f" }, { media: "(prefers-color-scheme: light)", color: "#ffffff" }] };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning className={`${sans.variable} ${naskh.variable}`}>
      <body className="min-h-dvh">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
