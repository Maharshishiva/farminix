"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { slugifyProduct } from "@/lib/farminix/utils";
import { useInView } from "@/hooks/useInView";
import { FallbackImage } from "./FallbackImage";
import { useStore } from "./StoreContext";

export function FeaturedOffer() {
  const { allProducts, siteConfig } = useStore();
  const [sectionRef, isInView] = useInView<HTMLElement>({ threshold: 0.2 });
  const offerCfg = siteConfig.featuredOffer;
  const [secondsLeft, setSecondsLeft] = useState(
    siteConfig.offersPage.countdownHours * 3600
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!offerCfg.enabled) return null;

  const product =
    allProducts.find((p) => p.id === offerCfg.productId) ||
    allProducts[0];
  if (!product) return null;

  const price = product.price;
  const oldPrice = product.oldPrice > price ? product.oldPrice : 0;
  const savings = oldPrice ? oldPrice - price : 0;
  const percent = oldPrice ? Math.round((savings / oldPrice) * 100) : 0;
  const imageSrc = offerCfg.image || product.image;

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <section
      ref={sectionRef}
      className={`zh-deal zh-reveal-section${isInView ? " is-in" : ""}`}
      aria-label="Deal of the day"
    >
      <div className="store-container">
        <div
          className="zdl__card"
          style={
            offerCfg.backgroundStart && offerCfg.backgroundEnd
              ? {
                  background: `linear-gradient(135deg, ${offerCfg.backgroundStart}, ${offerCfg.backgroundEnd})`,
                }
              : undefined
          }
        >
          {/* Art side: sun + dashed ring + pack + sticker */}
          <Link
            href={`/product/${slugifyProduct(product.name)}`}
            className="zdl__art"
            aria-label={`View ${product.name}`}
          >
            <div className="zdl__sun" aria-hidden="true" />
            <div className="zdl__ring" aria-hidden="true" />
            <FallbackImage
              src={imageSrc}
              alt={product.name}
              width={460}
              height={1024}
              className="zdl__pack relative z-10 max-h-[230px] sm:max-h-[270px] lg:max-h-[290px] w-auto h-auto object-contain drop-shadow-[0_18px_22px_rgba(20,18,16,0.34)]"
            />
            <span className="zdl__sticker">
              <strong className="zoff-font-display text-xl leading-none">
                {percent > 0 ? `${percent}%` : "TOP"}
              </strong>
              <span className="zoff-font-mono text-[9px] font-semibold uppercase tracking-wider mt-0.5">
                {percent > 0 ? "off" : "deal"}
              </span>
            </span>
          </Link>

          {/* Copy side */}
          <div className="p-5 sm:p-7 lg:p-8 flex flex-col justify-center gap-3.5 text-left">
            <span className="zh-eyebrow zh-eyebrow--sun">
              {offerCfg.eyebrow}
            </span>

            <h2 className="zh-retro zh-retro--cream text-[clamp(26px,3.2vw,40px)]">
              {product.name}
              {percent > 0 && (
                <span className="text-[#ffdf23] block">
                  {percent}% off today
                </span>
              )}
            </h2>

            <p className="text-[14px] sm:text-[15px] text-[#fff9dc]/90 leading-[1.5] max-w-[44ch]">
              {offerCfg.description || product.description}
            </p>

            {/* Countdown */}
            <div
              className="flex items-center gap-3"
              aria-label="Offer countdown"
            >
              {[
                { val: hrs, label: "HRS" },
                { val: mins, label: "MIN" },
                { val: secs, label: "SEC" },
              ].map((tile) => (
                <div key={tile.label} className="zdl__countdown-box">
                  <div className="zoff-font-display text-xl sm:text-2xl leading-none text-[#fff9dc]">
                    {tile.val}
                  </div>
                  <div className="zoff-font-mono text-[9.5px] tracking-[0.12em] text-[#ffdf23] mt-1">
                    {tile.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Price + Paper CTA */}
            <div className="flex flex-wrap items-center gap-5 pt-2">
              <Link
                href={`/product/${slugifyProduct(product.name)}`}
                className="zh-btn--paper"
              >
                <span>Grab the deal</span>
                <ArrowRight size={18} />
              </Link>

              <div className="flex items-baseline gap-2.5 flex-wrap">
                {price > 0 && (
                  <strong className="zoff-font-display text-2xl sm:text-3xl text-[#fff9dc]">
                    ₹{price.toLocaleString("en-IN")}
                  </strong>
                )}
                {oldPrice > 0 && (
                  <del className="text-base text-[#fff9dc]/70 font-medium">
                    ₹{oldPrice.toLocaleString("en-IN")}
                  </del>
                )}
                {savings > 0 && (
                  <span className="rounded-full bg-[#ffdf23] text-[#141210] px-3 py-1 zoff-font-mono text-[11px] font-semibold uppercase tracking-wider">
                    Save ₹{savings.toLocaleString("en-IN")}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
