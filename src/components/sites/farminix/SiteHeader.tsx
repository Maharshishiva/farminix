"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, ShoppingCart, UserRound, X } from "lucide-react";
import { HEADER_NAV_ITEMS, SITE_HEADER_CONFIG } from "@/lib/farminix/data";
import { useStore } from "./StoreContext";

function isNavActive(pathname: string, itemPath: string): boolean {
  if (itemPath === "/") return pathname === "/";
  if (itemPath === "/products") {
    return pathname === "/products" || pathname.startsWith("/product/");
  }
  if (itemPath === "/reach-out") {
    return pathname.startsWith("/reach-out");
  }
  return pathname === itemPath;
}

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const { user, openAuthModal, setIsCartOpen, totalCartCount } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHome = pathname === "/";
  const isCheckout = pathname.startsWith("/checkout");

  const handleNavigate = (path: string) => {
    setMobileMenuOpen(false);
    router.push(path);
  };

  return (
    <header
      className={`store-site-header w-full border-b border-slate-100 sticky top-0 z-40 select-none shadow-xs ${
        isCheckout ? "checkout-site-header" : ""
      } ${isHome ? "home-site-header" : "premium-inner-header"}`}
    >
      <div className="max-w-7xl mx-auto h-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-4 w-full">
        <div className="flex items-center shrink-0">
          <Link
            href="/"
            aria-label="Farminix home"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center cursor-pointer group"
          >
            <img
              src={SITE_HEADER_CONFIG.logoUrl}
              alt={SITE_HEADER_CONFIG.logoAlt}
              className="h-9 sm:h-10 md:h-11 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
            />
          </Link>
        </div>

        <nav
          aria-label="Main navigation"
          className="hidden xl:flex items-center justify-center gap-3 lg:gap-6"
        >
          {HEADER_NAV_ITEMS.map((item) => {
            const active = isNavActive(pathname, item.path);
            return (
              <button
                key={item.label}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => handleNavigate(item.path)}
                className={`relative text-xs sm:text-sm font-extrabold transition-all py-2 px-1 sm:px-2 whitespace-nowrap cursor-pointer flex flex-col items-center justify-center ${
                  active
                    ? "text-[#7C3AED]"
                    : "text-slate-600 hover:text-[#7C3AED]"
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <span className="absolute bottom-0 w-full max-w-[28px] h-0.5 bg-[#7C3AED] rounded-full animate-in fade-in" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            className="store-header-account"
            onClick={() => openAuthModal("account")}
            aria-label={user ? "My account" : "Log in or create account"}
          >
            <UserRound size={18} />
            <span className="hidden sm:inline">
              {user ? "My account" : "Log in"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className={`relative flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2.5 sm:py-2 text-xs font-bold text-white bg-[#7C3AED] hover:bg-[#6D28D9] border border-transparent rounded-xl transition-all shadow-2xs cursor-pointer active:scale-95 ${
              isCheckout ? "checkout-header-cart" : ""
            } ${isHome ? "home-header-cart" : ""}`}
            title="Open Shopping Cart"
          >
            <ShoppingCart className="w-5 h-5 sm:w-4 sm:h-4 text-white shrink-0" />
            <span className="hidden sm:inline">
              {SITE_HEADER_CONFIG.cartButtonText}
              {totalCartCount > 0 ? ` (${totalCartCount})` : ""}
            </span>
            {totalCartCount > 0 && (
              <span className="sm:hidden font-black text-xs">
                {totalCartCount}
              </span>
            )}
            {totalCartCount > 0 && (
              <span className="header-cart-count-badge hidden sm:flex absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#EA580C] text-white text-[10px] font-bold rounded-full items-center justify-center border-2 border-white shadow-xs">
                {totalCartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="xl:hidden p-2.5 text-slate-700 hover:text-[#7C3AED] hover:bg-purple-50 rounded-xl transition-colors cursor-pointer border border-slate-200/80 active:scale-95 flex items-center justify-center"
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="store-mobile-navigation"
            title="Toggle Menu"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6 stroke-[2.5]" />
            ) : (
              <Menu className="w-6 h-6 stroke-[2.5]" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          id="store-mobile-navigation"
          className="store-mobile-navigation xl:hidden border-t border-slate-100 shadow-xl px-4 py-3 space-y-1 animate-in slide-in-from-top-2 duration-200"
        >
          {HEADER_NAV_ITEMS.map((item) => {
            const active = isNavActive(pathname, item.path);
            return (
              <button
                key={item.label}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => handleNavigate(item.path)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left text-sm font-extrabold transition-all cursor-pointer ${
                  active
                    ? "bg-purple-50 text-[#7C3AED]"
                    : "text-slate-700 hover:bg-slate-50 hover:text-[#7C3AED]"
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <span className="w-2 h-2 rounded-full bg-[#7C3AED]" />
                )}
              </button>
            );
          })}
          <button
            type="button"
            className="w-full px-4 py-3 text-left text-sm font-semibold text-purple-700"
            onClick={() => {
              setMobileMenuOpen(false);
              if (user) {
                router.push("/orders");
              } else {
                openAuthModal("orders");
              }
            }}
          >
            Order History
          </button>
        </div>
      )}
    </header>
  );
}
