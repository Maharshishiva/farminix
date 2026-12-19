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
import { SiteHeader } from "@/components/sites/farminix/SiteHeader";
import { SiteFooter } from "@/components/sites/farminix/SiteFooter";
import { CartDrawer } from "@/components/sites/farminix/CartDrawer";
import { AuthModal } from "@/components/sites/farminix/AuthModal";
import { SupportModal } from "@/components/sites/farminix/SupportModal";
import { WhatsAppFab } from "@/components/sites/farminix/WhatsAppFab";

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

export const metadata: Metadata = {
  title: "Farminix — From Farm to Family",
  description:
    "Farminix delivers honest, farm-fresh staples and authentic grains directly to your dining table.",
  icons: {
    icon: "/sites/farminix/farminix_logo.webp",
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
          <div className="premium-storefront w-full min-h-screen flex flex-col relative">
            <SiteHeader />
            <main className="storefront-main flex-1">{children}</main>
            <SiteFooter />
            <CartDrawer />
            <AuthModal />
            <SupportModal />
            <WhatsAppFab />
          </div>
        </StoreProvider>
      </body>
    </html>
  );
}
