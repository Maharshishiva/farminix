"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowRight,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import {
  MANUFACTURER_DATA,
  SITE_HEADER_CONFIG,
  WHATSAPP_URL,
} from "@/lib/farminix/data";
import {
  getCategoryFallbackImage,
  getCategoryWheelImage,
  slugifyProduct,
} from "@/lib/farminix/utils";
import { FallbackImage } from "./FallbackImage";
import { useStore } from "./StoreContext";

const ANNOUNCEMENTS = [
  "FREE GUNTUR DELIVERY WITHIN 10 KM",
  "CODE FARM10 FOR 10% OFF ORDERS ABOVE ₹500",
  "26 KG FAMILY CHOICE RICE AT ₹2,400",
  "SORTEX CLEANED · ZERO SYNTHETIC POLISH",
  "DIRECT FROM ANDHRA PRADESH FARMS",
];

const SEARCH_PLACEHOLDERS = [
  "Rice",
  "Chilly",
  "Turmeric",
  "Dal",
  "Dry Fruits",
  "Oil",
];

const NAV_LINKS = [
  { label: "Shop", path: "/products", hasMega: true },
  { label: "Our story", path: "/about" },
  { label: "Essentials", path: "/essentials" },
  { label: "Recipes", path: "/recipes" },
  { label: "Blog", path: "/blog" },
  { label: "Offers", path: "/offers" },
  { label: "Contact", path: "/reach-out" },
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
  const { allProducts, allCategories, siteConfig, user, openAuthModal, setIsCartOpen, totalCartCount } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [typedPlaceholder, setTypedPlaceholder] = useState('Search "Rice"');
  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const hoverOpenedAtRef = useRef(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const word = SEARCH_PLACEHOLDERS[placeholderIdx];
    if (prefersReduced) {
      const t0 = window.setTimeout(
        () => setTypedPlaceholder(`Search "${word}"`),
        0
      );
      const id = window.setTimeout(() => {
        setPlaceholderIdx((prev) => (prev + 1) % SEARCH_PLACEHOLDERS.length);
      }, 3200);
      return () => {
        window.clearTimeout(t0);
        window.clearTimeout(id);
      };
    }

    let charIdx = 0;
    let deleting = false;
    let timer = 0;
    const tick = () => {
      if (!deleting) {
        charIdx += 1;
        setTypedPlaceholder(`Search "${word.slice(0, charIdx)}"`);
        if (charIdx >= word.length) {
          deleting = true;
          timer = window.setTimeout(tick, 1800);
          return;
        }
        timer = window.setTimeout(tick, 85);
      } else {
        charIdx -= 1;
        setTypedPlaceholder(`Search "${word.slice(0, Math.max(0, charIdx))}"`);
        if (charIdx <= 0) {
          setPlaceholderIdx((prev) => (prev + 1) % SEARCH_PLACEHOLDERS.length);
          return;
        }
        timer = window.setTimeout(tick, 45);
      }
    };
    timer = window.setTimeout(tick, 160);
    return () => window.clearTimeout(timer);
  }, [placeholderIdx]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        desktopSearchRef.current &&
        !desktopSearchRef.current.contains(target) &&
        mobileSearchRef.current &&
        !mobileSearchRef.current.contains(target)
      ) {
        setSearchOpen(false);
      }
      if (headerRef.current && !headerRef.current.contains(target)) {
        setMegaOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMegaOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const enabledCategories = useMemo(
    () =>
      allCategories
        .filter((c) => c.enabled)
        .map((c) => ({
          ...c,
          image: getCategoryWheelImage(c.id, c.image),
        })),
    [allCategories]
  );

  const searchResults = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return [];
    const primary = allProducts.filter((p) => {
      if (!p.enabled) return false;
      return `${p.name} ${p.category} ${p.brand}`.toLowerCase().includes(q);
    });
    if (primary.length > 0) return primary.slice(0, 5);
    return allProducts
      .filter((p) => p.enabled && (p.description || "").toLowerCase().includes(q))
      .slice(0, 5);
  }, [allProducts, searchValue]);

  const handleNavigate = (path: string) => {
    setMobileMenuOpen(false);
    setMegaOpen(false);
    setSearchOpen(false);
    router.push(path);
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    setMobileMenuOpen(false);
    setSearchOpen(false);
    router.push(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
  };

  const renderSearchPanel = () => {
    if (!searchOpen) return null;
    const q = searchValue.trim();

    return (
      <div className="zh-search__panel" role="listbox" aria-label="Search suggestions">
        {!q ? (
          <>
            <p className="zoff-font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#4a4640] px-1 pb-2">
              Popular categories
            </p>
            <div className="flex flex-wrap gap-1.5">
              {enabledCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    handleNavigate(
                      `/products?category=${encodeURIComponent(cat.name)}`
                    )
                  }
                  className="px-3 py-1.5 rounded-full border border-[#e4dcc9] bg-[#f5efe4] hover:bg-[#141210] hover:text-[#fbf7ee] hover:border-[#141210] text-xs font-medium text-[#141210] transition-colors"
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </>
        ) : searchResults.length > 0 ? (
          <div className="space-y-1">
            {searchResults.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() =>
                  handleNavigate(`/product/${slugifyProduct(product.name)}`)
                }
                className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[#f5efe4] text-left transition-colors"
              >
                <div className="w-10 h-12 rounded-lg bg-[#ede4d2] p-1 shrink-0 flex items-center justify-center overflow-hidden">
                  <FallbackImage
                    src={product.image}
                    fallbackSrc={getCategoryFallbackImage(product.category)}
                    alt={product.name}
                    width={80}
                    height={96}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#141210] truncate">
                    {product.name}
                  </p>
                  <p className="text-xs text-[#4a4640]">
                    {product.category}
                    {product.price > 0
                      ? ` · ₹${product.price.toLocaleString("en-IN")}`
                      : ""}
                  </p>
                </div>
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                handleNavigate(`/products?search=${encodeURIComponent(q)}`)
              }
              className="w-full mt-1 pt-2 border-t border-[#e4dcc9] flex items-center justify-between px-2 py-1.5 text-xs font-semibold text-[#4f1891] hover:underline"
            >
              <span>View all results for &ldquo;{q}&rdquo;</span>
              <ArrowRight size={14} />
            </button>
          </div>
        ) : (
          <p className="text-sm text-[#4a4640] px-2 py-3">
            No staples matched &ldquo;{q}&rdquo;. Try Rice, Chilly, or Oils.
          </p>
        )}
      </div>
    );
  };

  const isHeroSynced =
    pathname === "/" && !scrolled && !megaOpen && !mobileMenuOpen;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.headerSynced = isHeroSynced ? "true" : "false";
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.content = isHeroSynced ? root.dataset.heroBg || "#ffd819" : "#fbf7ee";
  }, [isHeroSynced]);

  return (
    <>
      {/* Zoff Announcement Ticker Bar (.zs-tick) */}
      <div className="zs-tick select-none" aria-label="Store announcements">
        <div className="zs-tick__track">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="zs-tick__group"
              aria-hidden={dup === 1 || undefined}
            >
              {ANNOUNCEMENTS.map((text) => (
                <span key={`${dup}-${text}`} className="zs-tick__item">
                  <span>{text}</span>
                  <span className="zs-tick__star" aria-hidden="true">
                    ✦
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Zoff Sticky Clean Header (.fsih) */}
      <div className="fsih-sticky-wrap">
        <header
          ref={headerRef}
          className={`fsih relative ${scrolled ? "is-scrolled" : ""} ${
            isHeroSynced ? "is-hero-synced" : ""
          }`}
          onMouseLeave={() => setMegaOpen(false)}
        >
          <div className="fsih__rail">
            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="zh-icon-btn fsih__ham"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="store-mobile-navigation"
            >
              {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>

            {/* Logo */}
            <Link
              href="/"
              aria-label="Farminix home"
              onClick={() => {
                setMobileMenuOpen(false);
                setMegaOpen(false);
              }}
              className="fsih__logo justify-self-center lg:justify-self-start"
            >
              <FallbackImage
                src={siteConfig.header.logoUrl || SITE_HEADER_CONFIG.logoUrl}
                fallbackSrc={SITE_HEADER_CONFIG.logoUrl}
                alt={siteConfig.header.logoAlt || SITE_HEADER_CONFIG.logoAlt}
                width={1141}
                height={325}
                data-header-logo="true"
              />
            </Link>

            {/* Desktop Nav */}
            <nav className="fsih__nav" aria-label="Main navigation">
              <ul className="fsih__list">
                {NAV_LINKS.map((item) => {
                  const active = isNavActive(pathname, item.path);
                  if (item.hasMega) {
                    return (
                      <li
                        key={item.label}
                        className="relative"
                        onMouseEnter={() => {
                          if (!megaOpen) {
                            hoverOpenedAtRef.current = Date.now();
                          }
                          setMegaOpen(true);
                        }}
                      >
                        <button
                          type="button"
                          aria-current={active ? "page" : undefined}
                          aria-expanded={megaOpen}
                          onClick={() => {
                            if (
                              megaOpen &&
                              Date.now() - hoverOpenedAtRef.current < 450
                            ) {
                              return;
                            }
                            setMegaOpen((prev) => !prev);
                          }}
                          className={`fsih__link ${active ? "is-active" : ""}`}
                        >
                          <span>{item.label}</span>
                          <ArrowDown
                            size={13}
                            className={`transition-transform duration-200 ${
                              megaOpen ? "rotate-180" : ""
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  }
                  return (
                    <li key={item.label}>
                      <Link
                        href={item.path}
                        aria-current={active ? "page" : undefined}
                        className={`fsih__link ${active ? "is-active" : ""}`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Desktop Predictive Search */}
            <div ref={desktopSearchRef} className="fsih__desktop-search">
              <form onSubmit={handleSearch} className="zh-search" role="search">
                <button
                  type="submit"
                  className="zh-search__submit"
                  aria-label="Search products"
                >
                  <Search size={18} />
                </button>
                <label className="sr-only" htmlFor="header-desktop-search">
                  Search staples and more
                </label>
                <input
                  id="header-desktop-search"
                  type="search"
                  value={searchValue}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchValue(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder={typedPlaceholder}
                  autoComplete="off"
                />
              </form>
              {renderSearchPanel()}
            </div>

            {/* Right Controls: Circular Account + Dark Cart Pill w/ Purple Badge */}
            <div className="fsih__right justify-self-end">
              <button
                type="button"
                className="zh-icon-btn"
                onClick={() => openAuthModal("account")}
                aria-label={user ? "My account" : "Log in or create account"}
                title={user ? user.name : "Account"}
              >
                <UserRound size={19} />
              </button>

              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="fsih__cart"
                aria-label={`Cart, ${totalCartCount} ${
                  totalCartCount === 1 ? "item" : "items"
                }`}
              >
                <ShoppingBag size={17} />
                <span className="hidden sm:inline">
                  {siteConfig.header.cartButtonText || SITE_HEADER_CONFIG.cartButtonText}
                </span>
                <span className="fsih__count">{totalCartCount}</span>
              </button>
            </div>
          </div>

          {/* Mobile Search Row */}
          <div ref={mobileSearchRef} className="fsih__mobile-search relative">
            <form onSubmit={handleSearch} className="zh-search" role="search">
              <button
                type="submit"
                className="zh-search__submit"
                aria-label="Search products"
              >
                <Search size={18} />
              </button>
              <label className="sr-only" htmlFor="header-mobile-search">
                Search staples and more
              </label>
              <input
                id="header-mobile-search"
                type="search"
                value={searchValue}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchValue(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder={SEARCH_PLACEHOLDERS[placeholderIdx]}
                autoComplete="off"
              />
            </form>
            {renderSearchPanel()}
          </div>

          {/* Desktop Mega Menu for Products (Zoff retro-bordered panel) */}
          {megaOpen && (
            <div
              className="fsih-mega hidden lg:block"
              role="region"
              aria-label="Shop by category"
            >
              <div className="store-container py-5">
                <div className="fsih-mega__panel">
                  <div className="flex items-center justify-between mb-5">
                    <span className="zh-eyebrow zh-eyebrow--warm">
                      Shop by category
                    </span>
                    <button
                      type="button"
                      onClick={() => handleNavigate("/products")}
                      className="zh-textlink border-b-2 border-[#ffdf23] pb-0.5"
                    >
                      <span>View all products ({allProducts.length})</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                  <div className="grid grid-cols-6 gap-4">
                    {enabledCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() =>
                          handleNavigate(
                            `/products?category=${encodeURIComponent(cat.name)}`
                          )
                        }
                        className="group text-left rounded-2xl border-2 border-[#e4dcc9] bg-[#f5efe4] hover:border-[#141210] hover:shadow-[3px_4px_0_#141210] hover:-translate-y-0.5 p-2.5 transition-all duration-200"
                      >
                        <div className="aspect-square rounded-xl overflow-hidden bg-white mb-2.5">
                          <FallbackImage
                            src={cat.image}
                            alt={cat.name}
                            width={320}
                            height={320}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <p className="font-semibold text-sm text-[#141210] group-hover:text-[#4f1891] truncate">
                          {cat.name}
                        </p>
                        <p className="zoff-font-mono text-[10px] uppercase tracking-wider text-[#4a4640] truncate mt-0.5">
                          {cat.items.slice(0, 2).join(" · ")}
                        </p>
                      </button>
                    ))}
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#e4dcc9] flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span className="zoff-font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#4a4640]">
                        Quick links
                      </span>
                      <button
                        type="button"
                        onClick={() => handleNavigate("/#bestsellers")}
                        className="text-xs font-semibold text-[#141210] hover:text-[#4f1891] transition-colors"
                      >
                        Popular Today
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNavigate("/offers")}
                        className="text-xs font-semibold text-[#141210] hover:text-[#4f1891] transition-colors"
                      >
                        Special Offers
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNavigate("/products")}
                        className="text-xs font-semibold text-[#141210] hover:text-[#4f1891] transition-colors"
                      >
                        Shop all
                      </button>
                    </div>
                    <span className="zoff-font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4f1891]">
                      Free Guntur delivery within 10 km
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </header>

        {/* Mobile Slide-Over Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-[75]">
            <div
              className="absolute inset-0 bg-[#141210]/50 backdrop-blur-[2px]"
              onClick={() => setMobileMenuOpen(false)}
            />
            <nav
              id="store-mobile-navigation"
              aria-label="Mobile navigation"
              className="relative h-full w-[min(360px,86vw)] bg-[#fbf7ee] flex flex-col shadow-2xl overflow-y-auto"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#e4dcc9] bg-[#f5efe4]">
                <Image
                  src={SITE_HEADER_CONFIG.logoUrl}
                  alt={SITE_HEADER_CONFIG.logoAlt}
                  width={1141}
                  height={325}
                  className="h-8 w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="zh-icon-btn"
                  aria-label="Close navigation menu"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="px-5 py-4 flex-1">
                <div className="divide-y divide-[#141210]/10">
                  <button
                    type="button"
                    onClick={() => handleNavigate("/")}
                    className="w-full flex items-center justify-between py-3.5 text-base font-medium text-[#141210]"
                  >
                    <span>Home</span>
                    <ArrowRight size={16} className="text-[#4f1891]" />
                  </button>
                  {NAV_LINKS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleNavigate(item.path)}
                      className="w-full flex items-center justify-between py-3.5 text-base font-medium text-[#141210]"
                    >
                      <span>{item.label}</span>
                      <ArrowRight size={16} className="text-[#4f1891]" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      if (user) {
                        router.push("/orders");
                      } else {
                        openAuthModal("orders");
                      }
                    }}
                    className="w-full flex items-center justify-between py-3.5 text-base font-medium text-[#141210]"
                  >
                    <span>Order History</span>
                    <ArrowRight size={16} className="text-[#4f1891]" />
                  </button>
                </div>

                <div className="mt-6 pt-5 border-t border-[#e4dcc9]">
                  <p className="zh-eyebrow text-[#4a4640] mb-3">
                    Shop by category
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {enabledCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() =>
                          handleNavigate(
                            `/products?category=${encodeURIComponent(cat.name)}`
                          )
                        }
                        className="px-3.5 py-2 rounded-full border border-[#e4dcc9] bg-[#f5efe4] text-xs font-semibold text-[#141210]"
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {WHATSAPP_URL && (
                <div className="px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[#e4dcc9] bg-[#f5efe4]">
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="zoff-font-mono text-[11px] uppercase tracking-wider text-[#4f1891] underline underline-offset-4 block"
                  >
                    WhatsApp {MANUFACTURER_DATA.contactPhone}
                  </a>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </>
  );
}
