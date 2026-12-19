"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ShoppingBag,
  Shuffle,
} from "lucide-react";
import {
  getCategoryFallbackImage,
  normalizeFilterKey,
  slugifyProduct,
} from "@/lib/farminix/utils";
import { ProductCard } from "./ProductCard";
import { FallbackImage } from "./FallbackImage";
import { useStore } from "./StoreContext";

export function ProductsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { allProducts, addToCart, setIsCartOpen } = useStore();

  const searchQuery = searchParams.get("search") || "";
  const selectedCategory = searchParams.get("category") || "";
  const filterParam = searchParams.get("filter") || "";

  const enabledProducts = useMemo(
    () => allProducts.filter((p) => p.enabled),
    [allProducts]
  );
  const [spinIndex, setSpinIndex] = useState(0);

  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      if (!product.enabled) return false;
      if (
        selectedCategory &&
        normalizeFilterKey(selectedCategory) !==
          normalizeFilterKey(product.category)
      ) {
        return false;
      }
      if (searchQuery) {
        const q = normalizeFilterKey(searchQuery);
        const matchesSearch = [
          product.name,
          product.brand,
          product.category,
          product.description,
        ].some((field) => normalizeFilterKey(field || "").includes(q));
        if (!matchesSearch) return false;
      }
      return true;
    });
  }, [allProducts, searchQuery, selectedCategory]);

  const pageTitle = searchQuery
    ? `Results for “${searchQuery}”`
    : selectedCategory ||
      (filterParam === "popular" ? "Family favourites." : "Browse Products");

  const highlightMatch = (name: string) => {
    if (!searchQuery) return name;
    const idx = name.toLowerCase().indexOf(searchQuery.toLowerCase());
    if (idx < 0) return name;
    return (
      <>
        {name.slice(0, idx)}
        <mark className="bg-[#ffdf23] px-0.5 rounded">{name.slice(idx, idx + searchQuery.length)}</mark>
        {name.slice(idx + searchQuery.length)}
      </>
    );
  };

  const resetAll = () => {
    router.push("/products");
  };

  const spinPick = enabledProducts[spinIndex % enabledProducts.length];
  const spinAnother = () => {
    if (enabledProducts.length <= 1) return;
    setSpinIndex((prev) => (prev + 5) % enabledProducts.length);
  };

  return (
    <div className="store-catalog-page">
      <div className="store-container store-section">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 className="zoff-font-display text-2xl sm:text-3xl text-[#141210] tracking-[0.01em]">
            {pageTitle}
          </h1>
          {(searchQuery || selectedCategory) && (
            <button
              type="button"
              className="store-clear-filter cursor-pointer"
              onClick={resetAll}
            >
              Clear filters and view all
            </button>
          )}
        </div>

        {filteredProducts.length > 0 ? (
          <div className="store-product-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                nameNode={highlightMatch(product.name)}
              />
            ))}
          </div>
        ) : (
          <div className="store-empty-state">
            <ShoppingBag size={36} className="text-[#4f1891]" />
            <h2>No products found</h2>
            <p>
              Try another search or browse all products.
            </p>
            <button type="button" className="store-button" onClick={resetAll}>
              Browse all products
            </button>
          </div>
        )}

        {spinPick && (
          <section
            className="mt-12 rounded-3xl border border-[#e4dcc9] bg-[#4f1891] text-white p-6 sm:p-10 shadow-[0_16px_36px_-26px_rgba(20,18,16,0.24)] grid md:grid-cols-[1.15fr_0.85fr] gap-8 items-center"
            aria-label="Pantry randomizer"
          >
            <div className="space-y-4 text-left">
              <span className="inline-flex items-center gap-1.5 bg-[#ffdf23] text-[#141210] border border-[#141210] rounded-full px-3 py-1 zoff-font-mono text-[11px] font-bold uppercase tracking-wider">
                CAN&apos;T DECIDE?
              </span>
              <h2 className="zoff-heading-cream text-3xl sm:text-5xl">
                Let your <span className="text-[#ffdf23]">pantry decide.</span>
              </h2>
              <p className="text-sm sm:text-base text-white/85 max-w-md leading-relaxed">
                {allProducts.length} Farminix items on the shelf. One tap picks a
                staple from our catalog to explore next.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={spinAnother}
                  className="store-button cursor-pointer"
                >
                  <Shuffle size={16} />
                  <span>Spin again</span>
                </button>
                {spinPick.inStock && spinPick.stockCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(spinPick);
                      setIsCartOpen(true);
                    }}
                    className="zoff-btn-yellow cursor-pointer"
                  >
                    <span>Add to bag · ₹{spinPick.price}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      router.push(`/product/${slugifyProduct(spinPick.name)}`)
                    }
                    className="zoff-btn-yellow cursor-pointer"
                  >
                    <span>Inspect listing</span>
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col items-center text-center gap-3">
              <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full bg-white/10 border-2 border-[#ffdf23]/60 p-4 flex items-center justify-center">
                <FallbackImage
                  src={spinPick.image}
                  fallbackSrc={getCategoryFallbackImage(spinPick.category)}
                  alt={spinPick.name}
                  width={420}
                  height={420}
                  className="w-full h-full object-contain rounded-xl"
                />
                <span className="absolute -top-2 -right-2 bg-[#ffdf23] text-[#141210] border border-[#e4dcc9] rounded-full w-14 h-14 flex items-center justify-center text-center zoff-font-mono text-[9px] font-bold uppercase leading-tight rotate-12">
                  PICK
                </span>
              </div>
              <div>
                <h3 className="zoff-font-display text-xl font-extrabold text-white">
                  {spinPick.name}
                </h3>
                <p className="zoff-font-mono text-[11px] uppercase tracking-wider text-[#ffdf23] mt-1">
                  {spinPick.category}
                  {spinPick.weight ? ` · ${spinPick.weight}` : ""}
                </p>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
