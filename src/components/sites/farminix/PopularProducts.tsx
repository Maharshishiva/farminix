"use client";

import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { POPULAR_PRODUCTS_CONFIG, PRODUCTS } from "@/lib/farminix/data";
import { ProductCard } from "./ProductCard";

export function PopularProducts() {
  const router = useRouter();
  if (!POPULAR_PRODUCTS_CONFIG.enabled) return null;

  const featured = POPULAR_PRODUCTS_CONFIG.featuredProductIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p && p.enabled));

  return (
    <section className="store-home-collection store-section">
      <div className="store-container">
        <div className="store-collection-toolbar">
          <div>
            <span className="store-eyebrow">
              {POPULAR_PRODUCTS_CONFIG.eyebrow}
            </span>
            <h2>{POPULAR_PRODUCTS_CONFIG.title}</h2>
            <p>{POPULAR_PRODUCTS_CONFIG.subtitle}</p>
          </div>
          <button
            type="button"
            className="store-text-link"
            onClick={() => router.push(POPULAR_PRODUCTS_CONFIG.viewAllUrl)}
          >
            {POPULAR_PRODUCTS_CONFIG.viewAllText}
            <ArrowRight size={18} />
          </button>
        </div>

        <div className="store-product-grid">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
