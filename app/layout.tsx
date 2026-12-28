import type { Metadata, Viewport } from "next";
import "@fontsource/anton/400.css";
import "@fontsource/pirata-one/400.css";
import "@fontsource/barlow-condensed/500.css";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/600-italic.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import "./globals.css";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "StickyNepal — Underground Art & Experimental Merch",
    template: "%s — StickyNepal"
  },
  description: SITE.description,
  applicationName: "StickyNepal",
  keywords: [
    "StickyNepal",
    "Nepal stickers",
    "Kathmandu streetwear",
    "independent art Nepal",
    "enamel pins Nepal",
    "posters Kathmandu",
    "band posters Nepal",
    "band stickers Nepal",
    "Pink Floyd stickers",
    "wall murals Kathmandu",
    "laptop wraps Nepal",
    "underground merch",
    "Nepal online store"
  ],
  authors: [{ name: "StickyNepal" }],
  creator: "StickyNepal",
  publisher: "StickyNepal",
  openGraph: {
    type: "website",
    locale: "en_NP",
    url: SITE.url,
    siteName: "StickyNepal",
    title: "StickyNepal — Stick It. Wear It. Live It.",
    description:
      "Underground art and experimental merch from Kathmandu. Fan-made band stickers, original vinyl stickers, badges, heavyweight streetwear, posters, band posters, wall murals and laptop wraps.",
    images: [
      {
        url: "/og/home.png",
        width: 1200,
        height: 630,
        alt: "StickyNepal — Stick It. Wear It. Live It."
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "StickyNepal — Stick It. Wear It. Live It.",
    description: "Underground art and experimental merch from Kathmandu, Nepal.",
    images: ["/og/home.png"]
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" }
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180" }]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" }
  },
  formatDetection: { telephone: false }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#080808",
  colorScheme: "dark"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink font-sans text-bone antialiased">{children}</body>
    </html>
  );
}
