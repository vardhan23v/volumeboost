import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { REPO } from "@/lib/release";

export const metadata: Metadata = {
  title: "VolumeBoost — Your Mac. Louder.",
  description:
    "A free, open-source macOS menu-bar app that amplifies your Mac's sound up to 400%, beyond the standard 100% volume limit. Native Swift and Core Audio, with a soft limiter to keep boosted sound clear.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://volumeboost.vercel.app"),
  keywords: ["macOS", "volume boost", "menu bar app", "Core Audio", "open source", "louder Mac"],
  openGraph: {
    title: "VolumeBoost — Your Mac. Louder.",
    description: "Amplify your Mac's sound up to 400% from the menu bar. Free and open source.",
    type: "website",
    images: [{ url: "/app-window.png", width: 770, height: 565, alt: "The VolumeBoost window showing a 400% boost slider" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "VolumeBoost — Your Mac. Louder.",
    description: "Amplify your Mac's sound up to 400% from the menu bar. Free and open source.",
    images: ["/app-window.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

// Runs before first paint: applies saved theme, else system preference. No FOUC.
const themeInit = `(function(){try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}})();`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "VolumeBoost",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "macOS 14.2 or later",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  license: "https://www.gnu.org/licenses/gpl-3.0.html",
  codeRepository: REPO,
  description: "A menu-bar app that amplifies all Mac audio up to 400% with a soft limiter.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="bg-white font-sans text-ink transition-colors duration-200 dark:bg-black dark:text-[#f5f5f7]">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
