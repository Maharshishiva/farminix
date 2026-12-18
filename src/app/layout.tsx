import type { Metadata } from "next";
import { Bricolage_Grotesque, Poppins, Space_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/sites/farminix/StoreContext";
import { SiteHeader } from "@/components/sites/farminix/SiteHeader";
import { SiteFooter } from "@/components/sites/farminix/SiteFooter";
import { CartDrawer } from "@/components/sites/farminix/CartDrawer";
import { AuthModal } from "@/components/sites/farminix/AuthModal";
import { SupportModal } from "@/components/sites/farminix/SupportModal";
import { WhatsAppFab } from "@/components/sites/farminix/WhatsAppFab";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-poppins",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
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
      className={`${bricolage.variable} ${poppins.variable} ${spaceMono.variable}`}
    >
      <body className="bg-[#faf5eb] font-sans text-[#1a0d2e] antialiased selection:bg-[#ffd426] selection:text-[#1a0d2e]">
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
