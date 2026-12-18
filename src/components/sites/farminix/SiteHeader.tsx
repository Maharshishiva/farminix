"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import {
  HEADER_NAV_ITEMS,
  MANUFACTURER_DATA,
  SITE_HEADER_CONFIG,
  WHATSAPP_URL,
} from "@/lib/farminix/data";
import { useStore } from "./StoreContext";

const ANNOUNCEMENTS = [
  "FREE GUNTUR DELIVERY WITHIN 10 KM",
  "CODE FARM10 FOR 10% OFF ORDERS ABOVE ₹500",
  "26 KG FAMILY CHOICE RICE AT ₹2,400",
  "SORTEX CLEANED · ZERO SYNTHETIC POLISH",
  "DIRECT FROM ANDHRA PRADESH FARMS",
];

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
  const [searchValue, setSearchValue] = useState("");

  const handleNavigate = (path: string) => {
    setMobileMenuOpen(false);
    router.push(path);
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    setMobileMenuOpen(false);
    router.push(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
  };

  return (
    <>
      <div
        className="zoff-announcement-bar select-none"
        aria-label="Store announcements"
      >
        <div className="zoff-ticker-track">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="zoff-ticker-group"
              aria-hidden={dup === 1 || undefined}
            >
              {ANNOUNCEMENTS.map((text) => (
                <span key={`${dup}-${text}`} className="zoff-ticker-item">
                  <span>{text}</span>
                  <span className="opacity-45" aria-hidden="true">
                    ·
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <header className="store-site-header select-none">
        <div className="store-site-header-inner">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="xl:hidden w-10 h-10 rounded-full border-[1.5px] border-[#111111] bg-white text-[#111111] flex items-center justify-center shadow-[2px_2px_0_#111111] active:translate-y-0.5 cursor-pointer"
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="store-mobile-navigation"
              title="Toggle Menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 stroke-[2.5]" />
              ) : (
                <Menu className="w-5 h-5 stroke-[2.5]" />
              )}
            </button>

            <Link
              href="/"
              aria-label="Farminix home"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center cursor-pointer group"
            >
              <img
                src={SITE_HEADER_CONFIG.logoUrl}
                alt={SITE_HEADER_CONFIG.logoAlt}
                data-header-logo="true"
                className="farminix-header-logo-img h-8 sm:h-9 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
              />
            </Link>
          </div>

          <nav
            aria-label="Main navigation"
            className="hidden xl:flex items-center justify-center gap-0.5 2xl:gap-1 min-w-0"
          >
            {HEADER_NAV_ITEMS.map((item) => {
              const active = isNavActive(pathname, item.path);
              return (
                <button
                  key={item.label}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => handleNavigate(item.path)}
                  className="zoff-nav-pill cursor-pointer"
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <form
              onSubmit={handleSearch}
              className="zoff-search-pill hidden md:flex w-[160px] 2xl:w-[210px]"
              role="search"
            >
              <Search size={16} className="text-[#65594e] shrink-0" />
              <label className="sr-only" htmlFor="header-desktop-search">
                Search products
              </label>
              <input
                id="header-desktop-search"
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder='Search "Family Choice"'
              />
            </form>

            <button
              type="button"
              className="store-header-account cursor-pointer"
              onClick={() => openAuthModal("account")}
              aria-label={user ? "My account" : "Log in or create account"}
            >
              <UserRound size={17} />
              <span className="hidden sm:inline">
                {user ? "My account" : "Log in"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="zoff-cart-pill cursor-pointer"
              title="Open Shopping Cart"
            >
              <ShoppingBag size={16} className="shrink-0" />
              <span className="hidden sm:inline">
                {SITE_HEADER_CONFIG.cartButtonText}
                {totalCartCount > 0 ? ` (${totalCartCount})` : ""}
              </span>
              {totalCartCount > 0 && (
                <span className="sm:hidden font-black text-xs">
                  {totalCartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="md:hidden px-3.5 pb-2.5">
          <form onSubmit={handleSearch} className="zoff-search-pill flex w-full">
            <Search size={16} className="text-[#65594e] shrink-0" />
            <label className="sr-only" htmlFor="header-mobile-search">
              Search products
            </label>
            <input
              id="header-mobile-search"
              type="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder='Search "Chilly Powder" or "Rice"'
            />
          </form>
        </div>

        {mobileMenuOpen && (
          <div
            id="store-mobile-navigation"
            className="xl:hidden border-t-[1.5px] border-[#111111] bg-[#faf5eb] shadow-2xl"
          >
            <div className="bg-[#ffd426] border-b-[1.5px] border-[#1a0d2e] px-5 py-4 flex items-center justify-between">
              <span className="zoff-font-display text-xl font-extrabold text-[#111111]">
                Hello, family.
              </span>
              <button
                type="button"
                aria-label="Close Navigation Menu"
                onClick={() => setMobileMenuOpen(false)}
                className="w-9 h-9 rounded-full bg-white border-[1.5px] border-[#111111] flex items-center justify-center"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-5 py-2 divide-y divide-dashed divide-[#111111]/20">
              {HEADER_NAV_ITEMS.map((item) => {
                const active = isNavActive(pathname, item.path);
                return (
                  <button
                    key={item.label}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => handleNavigate(item.path)}
                    className={`w-full flex items-center justify-between py-3.5 text-left text-base font-extrabold cursor-pointer ${
                      active ? "text-[#4f1891]" : "text-[#1a0d2e]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowRight size={16} />
                  </button>
                );
              })}

              <button
                type="button"
                className="w-full flex items-center justify-between py-3.5 text-left text-base font-extrabold text-[#111111] cursor-pointer"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (user) {
                    router.push("/orders");
                  } else {
                    openAuthModal("orders");
                  }
                }}
              >
                <span>Order History</span>
                <ArrowRight size={16} />
              </button>
            </div>

            {WHATSAPP_URL && (
              <div className="border-t-[1.5px] border-[#111111]/20 px-5 py-3.5 bg-[#f3ece0]">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="zoff-font-mono text-[11px] uppercase tracking-wider font-bold underline text-[#111111] block"
                >
                  Need a hand? WhatsApp {MANUFACTURER_DATA.contactPhone} — real
                  people reply.
                </a>
              </div>
            )}
          </div>
        )}
      </header>
    </>
  );
}
