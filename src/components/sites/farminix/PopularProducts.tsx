"use client";

import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { POPULAR_PRODUCTS_CONFIG, PRODUCTS } from "@/lib/farminix/data";
import { ProductCard } from "./ProductCard";

export function PopularProducts() {
  const router = useRouter();
  if (!POPULAR_PRODUCTS_CONFIG.enabled) return null;

  const primaryFeatured = POPULAR_PRODUCTS_CONFIG.featuredProductIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p && p.enabled));

  const extraPantry = PRODUCTS.filter(
    (p) =>
      p.enabled &&
      !POPULAR_PRODUCTS_CONFIG.featuredProductIds.includes(p.id)
  );

  const orderedProducts = [...primaryFeatured, ...extraPantry];
  const desktopShowcase = orderedProducts
    .filter((p) => p.image)
    .slice(0, 4);
  const mobileHorizontalPicks = orderedProducts.slice(0, 6);
  const mobileVerticalGrid = orderedProducts.slice(0, 8);

  return (
    <section className="bg-[#faf5eb] store-section border-t border-[#111111]/10">
      <div className="store-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-5 sm:mb-10">
          <div>
            <span className="store-eyebrow mb-2.5 sm:mb-3">
              {POPULAR_PRODUCTS_CONFIG.eyebrow}
            </span>
            <h2 className="zoff-heading-warm text-3xl sm:text-5xl lg:text-6xl">
              {POPULAR_PRODUCTS_CONFIG.title}.
            </h2>
            <p className="mt-2 sm:mt-3 text-xs sm:text-base text-[#5a4f45] font-medium">
              {POPULAR_PRODUCTS_CONFIG.subtitle}
            </p>
          </div>
          <button
            type="button"
            className="store-text-link self-start md:self-auto cursor-pointer"
            onClick={() => router.push(POPULAR_PRODUCTS_CONFIG.viewAllUrl)}
          >
            <span>{POPULAR_PRODUCTS_CONFIG.viewAllText}</span>
            <ArrowRight size={15} />
          </button>
        </div>

        {/* Desktop 4-column showcase */}
        <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {desktopShowcase.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Mobile Instamart/Zepto dual scrollable layout: horizontal quick-pick shelf + vertical 2-column grid */}
        <div className="sm:hidden space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="zoff-font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#4f1891]">
                Quick Pantry Picks · Swipe
              </span>
              <span className="zoff-font-mono text-[10px] font-bold text-[#138a44]">
                {mobileHorizontalPicks.length} items →
              </span>
            </div>
            <div
              className="zoff-mobile-card-rail zoff-hide-scrollbar"
              role="region"
              aria-label="Horizontal quick pantry picks"
            >
              {mobileHorizontalPicks.map((product) => (
                <div
                  key={`rail-${product.id}`}
                  className="w-[158px] shrink-0 snap-start"
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="zoff-font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#4f1891]">
                All Everyday Staples
              </span>
              <button
                type="button"
                onClick={() => router.push(POPULAR_PRODUCTS_CONFIG.viewAllUrl)}
                className="zoff-font-mono text-[10px] font-bold uppercase tracking-wider text-[#138a44] cursor-pointer"
              >
                See all ({orderedProducts.length})
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {mobileVerticalGrid.map((product) => (
                <ProductCard key={`grid-${product.id}`} product={product} />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-7 sm:mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => router.push(POPULAR_PRODUCTS_CONFIG.viewAllUrl)}
            className="store-button min-w-[210px] cursor-pointer"
          >
            <span>Shop all products</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
