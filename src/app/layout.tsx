import type { Metadata } from "next";
import {
  Caveat,
  IBM_Plex_Mono,
  Instrument_Serif,
  Lilita_One,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/sites/farminix/StoreContext";
import { StorefrontShell } from "@/components/sites/farminix/StorefrontShell";

const lilitaOne = Lilita_One({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-display",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-hand",
  display: "swap",
});

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://farminix.in").replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Farminix — From Farm to Family",
  description:
    "Farminix delivers honest, farm-fresh staples and authentic Sortex-cleaned grains directly from Guntur to your dining table.",
  icons: {
    icon: "/sites/farminix/farminix_logo.webp",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "Farminix",
    title: "Farminix — From Farm to Family",
    description:
      "Honest, farm-fresh rice, spices, oils, and everyday pantry staples directly from Guntur, Andhra Pradesh.",
    images: [
      {
        url: "/sites/farminix/home-farm-hero.webp",
        width: 1200,
        height: 630,
        alt: "Farminix — From Farm to Family",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Farminix — From Farm to Family",
    description:
      "Honest, farm-fresh rice, spices, oils, and everyday pantry staples directly from Guntur, Andhra Pradesh.",
    images: ["/sites/farminix/home-farm-hero.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${lilitaOne.variable} ${spaceGrotesk.variable} ${instrumentSerif.variable} ${ibmPlexMono.variable} ${caveat.variable}`}
    >
      <body className="bg-[#fbf7ee] font-sans text-[#141210] antialiased selection:bg-[#ffdf23] selection:text-[#141210]">
        <StoreProvider>
          <StorefrontShell>{children}</StorefrontShell>
        </StoreProvider>
      </body>
    </html>
  );
}
