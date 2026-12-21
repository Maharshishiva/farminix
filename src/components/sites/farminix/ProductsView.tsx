"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Plus,
  ShoppingBag,
  Shuffle,
  X,
} from "lucide-react";
import "@/lib/farminix/pages.css";
import { CUTOUT_IMAGES, getProductCutout } from "@/lib/farminix/cutouts";
import {
  getCategoryFallbackImage,
  getCategoryWheelImage,
  normalizeFilterKey,
  slugifyProduct,
} from "@/lib/farminix/utils";
import { ProductCard } from "./ProductCard";
import { FallbackImage } from "./FallbackImage";
import { useStore } from "./StoreContext";

const SHOP_RIBBON = [
  "SORTEX CLEANED",
  "ZERO SYNTHETIC POLISH",
  "DIRECT FROM GUNTUR",
  "26 KG FAMILY PACK",
  "FREE DELIVERY WITHIN 10 KM",
];

const SHOP_FAQS = [
  {
    q: "Which Farminix items are ready to order right now?",
    a: "Farminix Family Choice Rice (26 Kg) is live and ships directly from our Guntur processing unit. Other staples in Spices, Powders, Oils, Dal, and Dry Fruits are listed as upcoming previews while verified pack weights and pricing are finalized.",
  },
  {
    q: "Do you offer free delivery in Guntur?",
    a: "Yes — orders within 10 km of Gorantla, Guntur qualify for free doorstep delivery directly from our warehouse, with bulk assistance available through WhatsApp.",
  },
  {
    q: "Can I use a promo code on my order?",
    a: "Use code FARM10 inside your cart for 10% off eligible orders above ₹500.",
  },
  {
    q: "How do I enquire about bulk or wholesale rice bags?",
    a: "Visit our Contact page and select the Bulk topic to share your monthly quantity — our Guntur mill desk responds directly.",
  },
];

type SortOption = "featured" | "in-stock" | "price-asc" | "price-desc" | "name-asc";

export function ProductsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { allProducts, allCategories, addToCart, setIsCartOpen } = useStore();

  const searchQuery = searchParams.get("search") || "";
  const selectedCategory = searchParams.get("category") || "";
  const filterParam = searchParams.get("filter") || "";

  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [spinIndex, setSpinIndex] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinPop, setSpinPop] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const spinTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current) window.clearInterval(spinTimerRef.current);
    };
  }, []);

  const enabledProducts = useMemo(
    () => allProducts.filter((p) => p.enabled),
    [allProducts]
  );

  const enabledCategories = useMemo(
    () =>
      allCategories
        .filter((c) => c.enabled)
        .map((c) => ({
          ...c,
          image: getCategoryWheelImage(c.id, c.image),
          count: enabledProducts.filter(
            (p) =>
              normalizeFilterKey(p.category) === normalizeFilterKey(c.name)
          ).length,
        })),
    [allCategories, enabledProducts]
  );

  const filteredProducts = useMemo(() => {
    const base = enabledProducts.filter((product) => {
      if (
        selectedCategory &&
        normalizeFilterKey(selectedCategory) !==
          normalizeFilterKey(product.category)
      ) {
        return false;
      }
      if (searchQuery) {
        const q = normalizeFilterKey(searchQuery);
        const matchesPrimary = [
          product.name,
          product.brand,
          product.category,
        ].some((field) => normalizeFilterKey(field || "").includes(q));
        if (!matchesPrimary) return false;
      }
      return true;
    });

    const resolvedBase =
      searchQuery && base.length === 0
        ? enabledProducts.filter((product) => {
            if (
              selectedCategory &&
              normalizeFilterKey(selectedCategory) !==
                normalizeFilterKey(product.category)
            ) {
              return false;
            }
            const q = normalizeFilterKey(searchQuery);
            return normalizeFilterKey(product.description || "").includes(q);
          })
        : base;

    if (sortBy === "featured") return resolvedBase;
    const copy = [...resolvedBase];
    switch (sortBy) {
      case "in-stock":
        copy.sort((a, b) => Number(b.inStock && b.price > 0) - Number(a.inStock && a.price > 0));
        break;
      case "price-asc":
        copy.sort((a, b) => {
          const ap = a.price > 0 ? a.price : Number.MAX_SAFE_INTEGER;
          const bp = b.price > 0 ? b.price : Number.MAX_SAFE_INTEGER;
          return ap - bp;
        });
        break;
      case "price-desc":
        copy.sort((a, b) => b.price - a.price);
        break;
      case "name-asc":
        copy.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }
    return copy;
  }, [enabledProducts, searchQuery, selectedCategory, sortBy]);

  const companionProducts = useMemo(() => {
    if (!selectedCategory || filteredProducts.length > 2) return [];
    return enabledProducts
      .filter(
        (p) =>
          normalizeFilterKey(p.category) !== normalizeFilterKey(selectedCategory)
      )
      .slice(0, 4);
  }, [enabledProducts, filteredProducts.length, selectedCategory]);

  const heroTitle = searchQuery
    ? `Results for “${searchQuery}”.`
    : selectedCategory
      ? `${selectedCategory}.`
      : filterParam === "popular"
        ? "Family favourites."
        : "Fresh staples. All here.";

  const highlightMatch = (name: string) => {
    if (!searchQuery) return name;
    const idx = name.toLowerCase().indexOf(searchQuery.toLowerCase());
    if (idx < 0) return name;
    return (
      <>
        {name.slice(0, idx)}
        <mark className="bg-[#ffdf23] px-0.5 rounded">
          {name.slice(idx, idx + searchQuery.length)}
        </mark>
        {name.slice(idx + searchQuery.length)}
      </>
    );
  };

  const setCategory = (catName: string) => {
    if (!catName) {
      router.push(
        searchQuery
          ? `/products?search=${encodeURIComponent(searchQuery)}`
          : "/products",
        { scroll: false }
      );
      return;
    }
    router.push(`/products?category=${encodeURIComponent(catName)}`, {
      scroll: false,
    });
  };

  const resetAll = () => {
    setSortBy("featured");
    router.push("/products", { scroll: false });
  };

  const spinPick = enabledProducts[spinIndex % Math.max(1, enabledProducts.length)];
  const spinPickCutout = spinPick ? getProductCutout(spinPick) : null;

  const spinAnother = () => {
    if (enabledProducts.length <= 1 || isSpinning) return;
    setIsSpinning(true);
    setSpinPop(false);
    let ticks = 0;
    const targetTicks = 9;
    const targetIdx =
      (spinIndex + 1 + Math.floor(Math.random() * (enabledProducts.length - 1))) %
      enabledProducts.length;
    spinTimerRef.current = window.setInterval(() => {
      ticks += 1;
      if (ticks >= targetTicks) {
        if (spinTimerRef.current) window.clearInterval(spinTimerRef.current);
        spinTimerRef.current = null;
        setSpinIndex(targetIdx);
        setIsSpinning(false);
        setSpinPop(true);
        return;
      }
      setSpinIndex((prev) => (prev + 1) % enabledProducts.length);
    }, 85);
  };

  const showPromoBreak =
    !selectedCategory &&
    !searchQuery &&
    sortBy === "featured" &&
    filteredProducts.length >= 8;

  return (
    <div className="zshop w-full bg-[#fbf7ee] text-[#141210]">
      {/* Breadcrumb bar matching Zoff shop-all */}
      <div className="border-b border-[#141210]/10 bg-[#fbf7ee]">
        <div className="store-container py-2.5 flex items-center gap-2 zoff-font-mono text-[11px] uppercase tracking-[0.14em] text-[#4a4640]">
          <Link href="/" className="hover:text-[#4f1891]">
            Home
          </Link>
          <span>/</span>
          <button
            type="button"
            onClick={resetAll}
            className="hover:text-[#4f1891] cursor-pointer uppercase"
          >
            Shop all
          </button>
          {selectedCategory && (
            <>
              <span>/</span>
              <span className="text-[#141210] font-semibold">
                {selectedCategory}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Full-bleed Royal Purple Hero matching Zoff orange shop-all banner */}
      <section className="relative overflow-hidden bg-[#4f1891] text-[#fff9dc] py-10 sm:py-14 lg:py-16">
        <div className="store-container grid lg:grid-cols-[1.08fr_0.92fr] gap-8 lg:gap-12 items-center">
          <div className="text-left space-y-5 relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#141210] bg-[#ffdf23] px-3.5 py-1 zoff-font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#141210]">
              {enabledProducts.length} Pantry Essentials
            </span>
            <h1
              className="zoff-font-display text-[clamp(40px,5.8vw,78px)] leading-[0.95] tracking-[0.005em] text-[#fff9dc]"
              style={{
                WebkitTextStroke: "0.018em #141210",
                paintOrder: "stroke fill",
                textShadow:
                  "0.025em 0.03em 0 #240c42, 0.05em 0.06em 0 #240c42, 0.075em 0.09em 0 #141210",
              }}
            >
              {heroTitle}
            </h1>
            <p className="text-[16px] sm:text-[18px] text-[#fff9dc]/90 max-w-[46ch] leading-relaxed">
              Sortex-cleaned rice, pure Guntur spices, unpolished dal,
              cold-pressed oils, and handpicked dry fruits — direct from our
              mill to your kitchen.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#shop-grid"
                className="inline-flex items-center gap-2 min-h-[50px] px-6 rounded-xl border-2 border-[#141210] bg-[#ffdf23] text-[#141210] font-bold text-[15px] shadow-[4px_5px_0_#141210] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_3px_0_#141210] transition-all"
              >
                <span>Shop all</span>
                <ArrowRight size={17} />
              </a>
              <Link
                href="/reach-out#contact-form"
                className="inline-flex items-center gap-2 min-h-[50px] px-5 rounded-xl border-2 border-[#fff9dc]/60 bg-white/10 text-[#fff9dc] font-semibold text-[14px] hover:bg-white/20 transition-colors"
              >
                <span>Bulk &amp; wholesale</span>
              </Link>
            </div>
          </div>

          {/* Right Sunburst + 3 Standing Transparent Pouch Cutouts (no boxes!) */}
          <div className="relative h-[260px] sm:h-[320px] flex items-center justify-center">
            <div
              className="absolute w-[240px] h-[240px] sm:w-[300px] sm:h-[300px] rounded-full bg-[#ffdf23] border-[3px] border-[#141210]"
              aria-hidden="true"
            />
            <Image
              src={CUTOUT_IMAGES.chilly}
              alt="Farminix Red Chilly Powder pouch"
              width={275}
              height={420}
              className="zshop-hero-pack zshop-hero-pack--left relative z-10 w-[108px] sm:w-[138px] h-auto -mr-7 sm:-mr-9 translate-y-4"
            />
            <Image
              src={CUTOUT_IMAGES.rice}
              alt="Farminix Family Choice Rice 26 Kg bag"
              width={460}
              height={783}
              priority
              className="zshop-hero-pack zshop-hero-pack--center relative z-20 w-[132px] sm:w-[168px] h-auto"
            />
            <Image
              src={CUTOUT_IMAGES.turmeric}
              alt="Farminix Turmeric Powder pouch"
              width={330}
              height={507}
              className="zshop-hero-pack zshop-hero-pack--right relative z-10 w-[108px] sm:w-[138px] h-auto -ml-7 sm:-ml-9 translate-y-5"
            />
          </div>
        </div>
      </section>

      {/* USP Scrolling Marquee */}
      <div
        className="overflow-hidden bg-[#141210] text-[#fff9dc] border-y-2 border-[#141210] py-2.5 select-none"
        aria-hidden="true"
      >
        <div className="usp-marquee__track">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="flex items-center gap-8 pr-8 whitespace-nowrap zoff-font-mono text-[11.5px] font-semibold tracking-[0.14em]"
            >
              {SHOP_RIBBON.map((item) => (
                <span key={`${dup}-${item}`} className="inline-flex items-center gap-8">
                  <span>{item}</span>
                  <span className="text-[#ffdf23]">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Jump to a Shelf Horizontal Rail */}
      <section className="border-b border-[#e4dcc9] bg-[#f5efe4] py-6">
        <div className="store-container">
          <div className="flex items-center justify-between gap-3 mb-3.5">
            <span className="zoff-font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4a4640]">
              Jump to a shelf
            </span>
            {(selectedCategory || searchQuery) && (
              <button
                type="button"
                onClick={resetAll}
                className="zoff-font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#4f1891] hover:underline cursor-pointer"
              >
                Show everything
              </button>
            )}
          </div>
          <div className="flex items-stretch gap-3 overflow-x-auto pb-1 scrollbar-none">
            <button
              type="button"
              onClick={() => setCategory("")}
              className={`shrink-0 flex items-center gap-3 px-4 py-2.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                !selectedCategory
                  ? "bg-[#141210] border-[#141210] text-[#fff9dc] shadow-[3px_4px_0_#4f1891]"
                  : "bg-white border-[#141210]/20 text-[#141210] hover:border-[#141210]"
              }`}
            >
              <span className="w-9 h-9 rounded-xl bg-[#ffdf23] text-[#141210] flex items-center justify-center zoff-font-display text-sm border border-[#141210]">
                {enabledProducts.length}
              </span>
              <span>
                <span className="block text-xs font-bold leading-tight">
                  Everything
                </span>
                <span className="block zoff-font-mono text-[10px] opacity-75">
                  All shelves
                </span>
              </span>
            </button>
            {enabledCategories.map((cat) => {
              const active =
                normalizeFilterKey(selectedCategory) ===
                normalizeFilterKey(cat.name);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.name)}
                  className={`shrink-0 flex items-center gap-3 pr-4 pl-2 py-2 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                    active
                      ? "bg-[#4f1891] border-[#141210] text-[#fff9dc] shadow-[3px_4px_0_#141210]"
                      : "bg-white border-[#141210]/20 text-[#141210] hover:border-[#141210]"
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-[#fbf7ee] overflow-hidden border border-[#141210]/15 shrink-0">
                    <FallbackImage
                      src={cat.image}
                      alt={cat.name}
                      width={80}
                      height={80}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span>
                    <span className="block text-xs font-bold leading-tight">
                      {cat.name}
                    </span>
                    <span className="block zoff-font-mono text-[10px] opacity-75">
                      {cat.count} {cat.count === 1 ? "item" : "items"}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Catalog Grid + Filter/Sort Bar */}
      <section id="shop-grid" className="store-container py-8 sm:py-12 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategory("")}
              className={`px-3.5 py-2 rounded-full border-2 text-xs font-bold transition-all cursor-pointer ${
                !selectedCategory
                  ? "bg-[#141210] border-[#141210] text-[#fff9dc]"
                  : "bg-white border-[#141210]/20 text-[#141210] hover:border-[#141210]"
              }`}
            >
              Everything <span className="opacity-70 ml-0.5">{enabledProducts.length}</span>
            </button>
            {enabledCategories.map((cat) => {
              const active =
                normalizeFilterKey(selectedCategory) ===
                normalizeFilterKey(cat.name);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.name)}
                  className={`px-3.5 py-2 rounded-full border-2 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "bg-[#141210] border-[#141210] text-[#fff9dc]"
                      : "bg-white border-[#141210]/20 text-[#141210] hover:border-[#141210]"
                  }`}
                >
                  {cat.name} <span className="opacity-70 ml-0.5">{cat.count}</span>
                </button>
              );
            })}
            {searchQuery && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-full border-2 border-[#4f1891] bg-[#ffdf23] text-[#141210] text-xs font-bold cursor-pointer"
              >
                <span>“{searchQuery}”</span>
                <X size={13} />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
            <span className="zoff-font-mono text-[11px] uppercase tracking-[0.12em] text-[#4a4640]">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "product" : "products"}
            </span>
            <label className="sr-only" htmlFor="shop-sort-select">
              Sort products
            </label>
            <select
              id="shop-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-xl border-2 border-[#141210] bg-white px-3 py-2 text-xs font-bold text-[#141210] shadow-[2px_3px_0_#141210] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#4f1891]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="in-stock">In stock first</option>
              <option value="price-asc">Price: Low to high</option>
              <option value="price-desc">Price: High to low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="zshop-grid">
            {filteredProducts.map((product, idx) => (
              <Fragment key={product.id}>
                <ProductCard
                  product={product}
                  nameNode={highlightMatch(product.name)}
                />
                {showPromoBreak && idx === 3 && (
                  <div className="col-span-full my-2 rounded-3xl border-2 border-[#141210] bg-[#173f26] text-[#fff9dc] p-6 sm:p-8 shadow-[6px_7px_0_#141210] grid md:grid-cols-[1.2fr_0.8fr] gap-6 items-center">
                    <div className="text-left space-y-3">
                      <span className="inline-flex items-center rounded-full bg-[#ffdf23] text-[#141210] border border-[#141210] px-3 py-1 zoff-font-mono text-[10px] font-bold uppercase tracking-[0.14em]">
                        Direct from Guntur
                      </span>
                      <h2 className="zoff-font-display text-3xl sm:text-4xl leading-[1.02] text-[#fff9dc]">
                        Sortex cleaned, so every grain cooks{" "}
                        <span className="text-[#ffdf23]">light.</span>
                      </h2>
                      <p className="text-sm sm:text-[15px] text-[#fff9dc]/85 max-w-xl leading-relaxed">
                        Zero synthetic polish and zero middle-agent delays. Every
                        26 Kg Family Choice Rice bag is machine-cleaned,
                        traceable with FSSAI Lic 20126142000933, and sealed for
                        freshness.
                      </p>
                      <Link
                        href="/about"
                        className="inline-flex items-center gap-2 rounded-xl border-2 border-[#141210] bg-[#ffdf23] px-4 py-2.5 text-xs font-bold text-[#141210] shadow-[3px_3px_0_#141210] hover:bg-[#fff9dc] transition-colors"
                      >
                        <span>Read our milling story</span>
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                    <div className="flex justify-center md:justify-end">
                      <div className="relative flex items-center justify-center w-44 h-44 sm:w-52 sm:h-52">
                        <div
                          className="absolute inset-3 rounded-full bg-[#ffdf23]"
                          aria-hidden="true"
                        />
                        <Image
                          src={CUTOUT_IMAGES.rice}
                          alt="Farminix Family Choice Rice 26 Kg bag"
                          width={460}
                          height={783}
                          className="relative z-10 h-44 sm:h-52 w-auto object-contain zshop-hero-pack"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </Fragment>
            ))}
          </div>
        ) : (
          <div className="store-empty-state">
            <ShoppingBag size={36} className="text-[#4f1891]" />
            <h2>No products found</h2>
            <p>Try another search or browse all Farminix staples.</p>
            <button type="button" className="store-button" onClick={resetAll}>
              Browse all products
            </button>
          </div>
        )}

        {/* Companion shelf when a filtered category has only 1–2 items */}
        {companionProducts.length > 0 && (
          <div className="mt-12 pt-8 border-t border-dashed border-[#141210]/20">
            <div className="flex items-center justify-between gap-3 mb-5">
              <h2 className="zoff-font-display text-2xl sm:text-3xl text-[#141210]">
                More from the pantry.
              </h2>
              <button
                type="button"
                onClick={resetAll}
                className="zh-textlink text-xs cursor-pointer"
              >
                <span>View all {enabledProducts.length}</span>
                <ArrowRight size={14} />
              </button>
            </div>
            <div className="zshop-grid">
              {companionProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}

        {/* Interactive Roulette: Let your pantry decide */}
        {spinPick && (
          <section
            className="mt-14 rounded-3xl border-2 border-[#141210] bg-[#4f1891] text-white p-6 sm:p-10 shadow-[7px_8px_0_#141210] grid md:grid-cols-[1.15fr_0.85fr] gap-8 items-center"
            aria-label="Pantry randomizer"
          >
            <div className="space-y-4 text-left">
              <span className="inline-flex items-center gap-1.5 bg-[#ffdf23] text-[#141210] border-2 border-[#141210] rounded-full px-3 py-1 zoff-font-mono text-[10.5px] font-bold uppercase tracking-wider">
                CAN&apos;T DECIDE?
              </span>
              <h2 className="zoff-heading-cream text-3xl sm:text-5xl">
                Let your <span className="text-[#ffdf23]">pantry decide.</span>
              </h2>
              <p className="text-sm sm:text-base text-white/85 max-w-md leading-relaxed">
                {enabledProducts.length} Farminix items on the shelf. One tap
                rolls the reel and picks a staple to explore next.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={spinAnother}
                  disabled={isSpinning}
                  className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-[#141210] bg-[#fbf7ee] text-[#141210] font-bold text-sm shadow-[3px_4px_0_#141210] hover:bg-[#ffdf23] transition-colors cursor-pointer disabled:opacity-70"
                >
                  <Shuffle size={16} />
                  <span>{isSpinning ? "Spinning..." : "Spin again"}</span>
                </button>
                {spinPick.inStock && spinPick.stockCount > 0 && spinPick.price > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(spinPick);
                      setIsCartOpen(true);
                    }}
                    className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-[#141210] bg-[#ffdf23] text-[#141210] font-bold text-sm shadow-[3px_4px_0_#141210] hover:bg-white transition-colors cursor-pointer"
                  >
                    <span>Add to bag · ₹{spinPick.price.toLocaleString("en-IN")}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      router.push(`/product/${slugifyProduct(spinPick.name)}`)
                    }
                    className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-[#141210] bg-[#ffdf23] text-[#141210] font-bold text-sm shadow-[3px_4px_0_#141210] hover:bg-white transition-colors cursor-pointer"
                  >
                    <span>Inspect listing</span>
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col items-center text-center gap-3">
              <div
                className={`relative w-48 h-48 sm:w-56 sm:h-56 rounded-full bg-[#ffdf23] border-[3px] border-[#141210] p-4 flex items-center justify-center shadow-[5px_6px_0_#240c42] ${
                  isSpinning ? "zshop-spin-rolling" : spinPop ? "zshop-spin-pop" : ""
                }`}
              >
                {spinPickCutout ? (
                  <Image
                    src={spinPickCutout}
                    alt={spinPick.name}
                    width={420}
                    height={520}
                    className="w-full h-full object-contain drop-shadow-[0_12px_16px_rgba(20,18,16,0.28)]"
                  />
                ) : (
                  <FallbackImage
                    src={spinPick.image}
                    fallbackSrc={getCategoryFallbackImage(spinPick.category)}
                    alt={spinPick.name}
                    width={420}
                    height={420}
                    className="w-full h-full object-contain rounded-xl"
                  />
                )}
                <span className="absolute -top-2 -right-2 bg-[#141210] text-[#ffdf23] border-2 border-[#ffdf23] rounded-full w-14 h-14 flex items-center justify-center text-center zoff-font-mono text-[9.5px] font-bold uppercase leading-tight rotate-12">
                  PICK
                </span>
              </div>
              <div>
                <h3 className="zoff-font-display text-2xl font-normal text-white">
                  {spinPick.name}
                </h3>
                <p className="zoff-font-mono text-[11px] uppercase tracking-wider text-[#ffdf23] mt-1">
                  {spinPick.category}
                  {spinPick.weight ? ` · ${spinPick.weight}` : " · Upcoming"}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Honey-Peach Pantry Essentials Banner */}
        <section className="mt-12 rounded-3xl border-2 border-[#141210] bg-[#ffe6a0] p-6 sm:p-10 shadow-[6px_7px_0_#141210] grid md:grid-cols-[1.15fr_0.85fr] gap-8 items-center">
          <div className="text-left space-y-3">
            <span className="zoff-font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#4f1891]">
              Kitchen foundation
            </span>
            <h2 className="zoff-font-display text-3xl sm:text-5xl text-[#141210] leading-[1.02]">
              Six staples build most Telugu kitchens.
            </h2>
            <p className="text-sm sm:text-base text-[#3d3833] max-w-lg leading-relaxed">
              Rice, groundnut oil, unpolished dal, red chilly powder, pure
              turmeric, and whole spices. Explore every shelf or read how to
              cook with them.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/recipes"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#141210] bg-[#4f1891] px-5 py-2.5 text-sm font-bold text-[#fff9dc] shadow-[3px_4px_0_#141210] hover:bg-[#370f6b] transition-colors"
              >
                <span>Browse recipes</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/essentials"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#141210] bg-[#fbf7ee] px-5 py-2.5 text-sm font-bold text-[#141210] shadow-[3px_4px_0_#141210] hover:bg-white transition-colors"
              >
                <span>Daily rituals</span>
              </Link>
            </div>
          </div>
          <div className="flex items-end justify-center gap-1 sm:gap-2">
            <Image
              src={CUTOUT_IMAGES.dal}
              alt="Farminix Farm Dal"
              width={357}
              height={495}
              className="w-20 sm:w-24 h-auto -rotate-6 drop-shadow-[0_12px_14px_rgba(20,18,16,0.2)]"
            />
            <Image
              src={CUTOUT_IMAGES.oil}
              alt="Farminix Cold-Pressed Groundnut Oil"
              width={155}
              height={561}
              className="w-12 sm:w-14 h-auto drop-shadow-[0_12px_14px_rgba(20,18,16,0.2)]"
            />
            <Image
              src={CUTOUT_IMAGES.chilly}
              alt="Farminix Red Chilly Powder"
              width={275}
              height={420}
              className="w-20 sm:w-24 h-auto rotate-3 drop-shadow-[0_12px_14px_rgba(20,18,16,0.2)]"
            />
            <Image
              src={CUTOUT_IMAGES.wholeSpices}
              alt="Farminix Whole Spices"
              width={323}
              height={468}
              className="w-20 sm:w-24 h-auto rotate-6 drop-shadow-[0_12px_14px_rgba(20,18,16,0.2)]"
            />
          </div>
        </section>

        {/* Questions we get on this page (smooth grid accordion) */}
        <section className="mt-14 text-left max-w-4xl">
          <p className="zh-eyebrow zh-eyebrow--warm mb-2">Before you checkout</p>
          <h2 className="zh-retro mb-6">
            Questions we get <em>on this page.</em>
          </h2>
          <div className="space-y-3">
            {SHOP_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  data-open={isOpen ? "true" : "false"}
                  className="zp-acc-item rounded-2xl border-2 border-[#141210] bg-white shadow-[4px_5px_0_#141210] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-bold text-sm sm:text-base text-[#141210] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <span
                      className={`w-8 h-8 rounded-full border-2 border-[#141210] flex items-center justify-center shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-45 bg-[#ffdf23]" : "bg-[#fbf7ee]"
                      }`}
                    >
                      <Plus size={15} />
                    </span>
                  </button>
                  <div className="zp-acc-panel">
                    <div>
                      <p className="px-5 pb-4 text-sm text-[#4a4640] leading-relaxed border-t border-dashed border-[#141210]/15 pt-3">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </section>
    </div>
  );
}
