import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/sites/farminix/StoreContext";
import { SiteHeader } from "@/components/sites/farminix/SiteHeader";
import { SiteFooter } from "@/components/sites/farminix/SiteFooter";
import { CartDrawer } from "@/components/sites/farminix/CartDrawer";
import { AuthModal } from "@/components/sites/farminix/AuthModal";
import { SupportModal } from "@/components/sites/farminix/SupportModal";
import { WhatsAppFab } from "@/components/sites/farminix/WhatsAppFab";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Farminix — From Farm to Family",
  description:
    "Farminix delivers honest, farm-fresh staples and authentic grains directly to your dining table.",
  icons: {
    icon: "/sites/farminix/farminix_logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="bg-slate-50 font-sans text-gray-900 antialiased selection:bg-emerald-100 selection:text-emerald-800">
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
