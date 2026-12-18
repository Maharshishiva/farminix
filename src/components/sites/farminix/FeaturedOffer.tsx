"use client";

import type { CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { FEATURED_OFFER_CONFIG, PRODUCTS } from "@/lib/farminix/data";
import { slugifyProduct } from "@/lib/farminix/utils";

export function FeaturedOffer() {
  const router = useRouter();
  if (!FEATURED_OFFER_CONFIG.enabled) return null;

  const product =
    PRODUCTS.find((p) => p.id === FEATURED_OFFER_CONFIG.productId) ||
    PRODUCTS[0];
  if (!product) return null;

  const price = product.price;
  const oldPrice = product.oldPrice > price ? product.oldPrice : 0;
  const savings = oldPrice ? oldPrice - price : 0;
  const percent = oldPrice ? Math.round((savings / oldPrice) * 100) : 0;
  const imageSrc = FEATURED_OFFER_CONFIG.image || product.image;

  return (
    <section
      className="home-featured-offer"
      style={
        {
          "--offer-start": FEATURED_OFFER_CONFIG.backgroundStart,
          "--offer-end": FEATURED_OFFER_CONFIG.backgroundEnd,
          "--offer-accent": FEATURED_OFFER_CONFIG.accentColor,
        } as CSSProperties
      }
      aria-label="Featured Farminix offer"
    >
      <div className="home-featured-offer-glow" aria-hidden="true" />
      <div className="home-featured-offer-copy">
        <span className="home-featured-offer-eyebrow">
          <Sparkles size={15} />
          {FEATURED_OFFER_CONFIG.eyebrow}
        </span>
        <h2>{FEATURED_OFFER_CONFIG.title}</h2>
        <p>{FEATURED_OFFER_CONFIG.description || product.description}</p>

        <div className="home-featured-offer-price">
          {price > 0 && <strong>₹{price.toLocaleString("en-IN")}</strong>}
          {oldPrice > 0 && <del>₹{oldPrice.toLocaleString("en-IN")}</del>}
          {savings > 0 && <span>Save ₹{savings.toLocaleString("en-IN")}</span>}
        </div>

        <button
          type="button"
          onClick={() => router.push(`/product/${slugifyProduct(product.name)}`)}
        >
          {FEATURED_OFFER_CONFIG.ctaText} <ArrowUpRight size={18} />
        </button>

        {product.weight && (
          <small>
            {product.weight} · {product.category}
          </small>
        )}
      </div>

      <div className="home-featured-offer-product">
        <span className="home-featured-offer-stamp">
          {percent > 0 ? `${percent}%` : "FAMILY"}
          <small>{percent > 0 ? "SAVING" : "FAVOURITE"}</small>
        </span>
        <div className="home-featured-offer-orbit" aria-hidden="true" />
        <img src={imageSrc} alt={product.name} />
        <span className="home-featured-offer-product-name">{product.name}</span>
      </div>
    </section>
  );
}
