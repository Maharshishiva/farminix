"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { CartDrawer } from "./CartDrawer";
import { AuthModal } from "./AuthModal";
import { SupportModal } from "./SupportModal";
import { WhatsAppFab } from "./WhatsAppFab";
import { OpeningSplash } from "./OpeningSplash";
import { SecurityGuard } from "./SecurityGuard";

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute =
    pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminRoute) {
    return (
      <>
        <SecurityGuard />
        <main className="min-h-screen w-full">{children}</main>
      </>
    );
  }

  return (
    <div className="premium-storefront w-full min-h-screen flex flex-col relative">
      <SecurityGuard />
      {pathname === "/" && <OpeningSplash />}
      <SiteHeader />
      <main className="storefront-main relative z-[1] isolate flex-1">{children}</main>
      <SiteFooter />
      <CartDrawer />
      <AuthModal />
      <SupportModal />
      <WhatsAppFab />
    </div>
  );
}
