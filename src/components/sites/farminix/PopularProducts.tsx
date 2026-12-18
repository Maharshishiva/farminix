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
      p.image &&
      !POPULAR_PRODUCTS_CONFIG.featuredProductIds.includes(p.id)
  ).slice(0, Math.max(0, 4 - primaryFeatured.length));

  const showcaseProducts = [...primaryFeatured, ...extraPantry];

  return (
    <section className="bg-[#faf5eb] store-section border-t border-[#111111]/10">
      <div className="store-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <span className="store-eyebrow mb-3">
              {POPULAR_PRODUCTS_CONFIG.eyebrow}
            </span>
            <h2 className="zoff-heading-warm text-3xl sm:text-5xl lg:text-6xl">
              {POPULAR_PRODUCTS_CONFIG.title}.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#5a4f45] font-medium">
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {showcaseProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-8 flex justify-center">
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
