"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import {
  FEATURED_OFFER_CONFIG,
  OFFERS_PAGE_DATA,
  PRODUCTS,
} from "@/lib/farminix/data";
import { slugifyProduct } from "@/lib/farminix/utils";

export function FeaturedOffer() {
  const router = useRouter();
  const [secondsLeft, setSecondsLeft] = useState(
    OFFERS_PAGE_DATA.countdownHours * 3600
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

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

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <section
      className="home-featured-offer"
      aria-label="Featured Farminix offer"
    >
      <div className="space-y-5 z-10 text-left">
        <span className="inline-flex items-center gap-2 zoff-font-mono text-[11px] font-bold tracking-[0.14em] uppercase text-[#ffd426]">
          {FEATURED_OFFER_CONFIG.eyebrow}
        </span>

        <h2 className="zoff-heading-cream text-4xl sm:text-5xl lg:text-6xl">
          {FEATURED_OFFER_CONFIG.title}{" "}
          {percent > 0 && (
            <span className="text-[#ffd426] block sm:inline">
              {percent}% off
            </span>
          )}
        </h2>

        <p className="text-sm sm:text-base text-[#faf5eb]/90 max-w-lg leading-relaxed font-medium">
          {FEATURED_OFFER_CONFIG.description || product.description}
        </p>

        <div className="flex items-center gap-2.5" aria-label="Offer countdown">
          {[
            { val: hrs, label: "HRS" },
            { val: mins, label: "MIN" },
            { val: secs, label: "SEC" },
          ].map((tile) => (
            <div key={tile.label} className="zoff-countdown-box">
              <div className="zoff-font-display text-2xl font-extrabold leading-none">
                {tile.val}
              </div>
              <div className="zoff-font-mono text-[9px] tracking-[0.14em] text-[#ffd426] mt-1">
                {tile.label}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <button
            type="button"
            className="zoff-btn-yellow cursor-pointer"
            onClick={() =>
              router.push(`/product/${slugifyProduct(product.name)}`)
            }
          >
            <span>{FEATURED_OFFER_CONFIG.ctaText}</span>
            <ArrowRight size={17} />
          </button>

          <div className="flex items-baseline gap-2.5 flex-wrap">
            {price > 0 && (
              <strong className="zoff-font-display text-3xl font-extrabold text-white">
                ₹{price.toLocaleString("en-IN")}
              </strong>
            )}
            {oldPrice > 0 && (
              <del className="text-sm text-white/75 font-semibold">
                ₹{oldPrice.toLocaleString("en-IN")}
              </del>
            )}
            {savings > 0 && (
              <span className="bg-white text-[#111111] border border-[#111111] rounded-full px-3 py-1 zoff-font-mono text-[10px] font-bold uppercase">
                Save ₹{savings.toLocaleString("en-IN")}
              </span>
            )}
          </div>
        </div>

        {product.weight && (
          <p className="zoff-font-mono text-[11px] uppercase tracking-wider text-white/80">
            {product.weight} · {product.category}
          </p>
        )}
      </div>

      <div className="relative flex items-center justify-center min-h-[280px] sm:min-h-[340px]">
        <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-[#ffd426] border-2 border-[#1a0d2e] flex items-center justify-center p-4 shadow-[4px_4px_0_#1a0d2e]">
          <img
            src={imageSrc}
            alt={product.name}
            className="w-full h-[112%] object-contain drop-shadow-[0_18px_22px_rgba(26,13,46,0.38)]"
          />
        </div>

        <span className="absolute top-2 right-4 sm:right-6 w-20 h-20 rounded-full bg-[#240c42] text-[#ffd426] border-2 border-[#ffd426] flex flex-col items-center justify-center rotate-12 shadow-[3px_3px_0_rgba(0,0,0,0.35)]">
          <strong className="zoff-font-display text-xl font-extrabold leading-none">
            {percent > 0 ? `${percent}%` : "TOP"}
          </strong>
          <small className="zoff-font-mono text-[9px] uppercase tracking-widest mt-0.5 text-white">
            {percent > 0 ? "off" : "pick"}
          </small>
        </span>

        <span className="absolute bottom-0 bg-[#111111] text-[#faf5eb] border border-white/25 rounded-full px-4 py-1.5 text-xs font-bold shadow-md">
          {product.name}
        </span>
      </div>
    </section>
  );
}
