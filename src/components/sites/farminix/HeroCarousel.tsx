"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { HERO_CONFIG } from "@/lib/farminix/data";

interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  accent: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  bg: string;
  image: string;
  imageAlt: string;
  isBanner?: boolean;
  isCutout?: boolean;
  headingDark?: boolean;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "banner",
    eyebrow: "Direct from Andhra Pradesh Farms",
    title: "Real grains.",
    accent: "Nothing else.",
    subtitle:
      "Honest, farm-fresh staples and authentic 26 Kg Family Choice Rice delivered straight to your dining table.",
    ctaLabel: HERO_CONFIG.buttonText || "Shop now",
    ctaHref: HERO_CONFIG.shopNowUrl || "/products",
    bg: "#ffdf23",
    image: HERO_CONFIG.bannerImage,
    imageAlt: HERO_CONFIG.altText,
    isBanner: true,
    headingDark: true,
  },
  {
    id: "rice",
    eyebrow: "Family Favourite · 26 Kg Bag",
    title: "Family Choice",
    accent: "Rice. 20% off.",
    subtitle:
      "Sortex cleaned, zero synthetic polish, sealed in heavy-duty 26 Kg moisture-lock bags. Free Guntur delivery within 10 km.",
    ctaLabel: "Shop rice bag",
    ctaHref: "/product/farminix-family-choice-rice",
    bg: "#5ac5fc",
    image: "/sites/farminix/farminix_rice_front.webp",
    imageAlt: "Farminix Family Choice Rice 26 Kg bag",
    isCutout: true,
  },
  {
    id: "spices",
    eyebrow: "Pure Harvest Pantry",
    title: "Guntur spices,",
    accent: "oils & dry fruits.",
    subtitle:
      "Explore chillies, whole spices, groundnut oil, dals, and handpicked dry fruits built for everyday family cooking.",
    ctaLabel: "Explore collection",
    ctaHref: "/products",
    bg: "#8ee4c7",
    image: "/sites/farminix/home-farm-hero.webp",
    imageAlt: "Farminix farm-to-family staples",
    isBanner: true,
  },
];

const USP_ITEMS = [
  "Carefully sourced",
  "Sortex cleaned & sorted",
  "Zero synthetic polish",
  "26 Kg moisture-lock bags",
  "Direct from Guntur mill",
];

export function HeroCarousel() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5600);
    return () => window.clearInterval(id);
  }, [paused]);

  if (!HERO_CONFIG.enabled) return null;

  const slide = HERO_SLIDES[activeIdx];
  const prevSlide = () =>
    setActiveIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () =>
    setActiveIdx((prev) => (prev + 1) % HERO_SLIDES.length);

  return (
    <>
      <section
        className="hero-shell"
        style={{ backgroundColor: slide.bg }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        aria-label="Featured Farminix collections"
      >
        <div className="hero-viewport">
          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-8 lg:gap-12 items-center min-h-[380px] sm:min-h-[430px] lg:min-h-[470px]">
            {/* Copy Column */}
            <div className="space-y-5 text-left relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#141210] text-[#fff9dc] px-3.5 py-1.5 zoff-font-mono text-[10.5px] font-medium tracking-[0.16em] uppercase">
                <span className="text-[#ffdf23]" aria-hidden="true">
                  ✦
                </span>
                {slide.eyebrow}
              </span>

              <h1
                className="zoff-font-display text-[clamp(44px,6.4vw,84px)] leading-[0.98] tracking-[0.005em] text-[#fff9dc]"
                style={{
                  WebkitTextStroke: "0.02em #4f1891",
                  paintOrder: "stroke fill",
                  textShadow:
                    "0.012em 0.014em 0 #4f1891, 0.024em 0.028em 0 #4f1891, 0.036em 0.042em 0 #4f1891, 0.048em 0.056em 0 #4f1891, 0.06em 0.07em 0 #4f1891, 0.072em 0.084em 0 #4f1891",
                }}
              >
                {slide.title}
                <span className="block text-[#fff9dc] mt-1">{slide.accent}</span>
              </h1>

              <p className="text-[16px] sm:text-[18px] leading-[1.5] text-[#141210]/85 max-w-[44ch] font-medium">
                {slide.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link href={slide.ctaHref} className="zh-btn">
                  <span>{slide.ctaLabel}</span>
                  <ArrowRight size={18} />
                </Link>
                <Link
                  href="/offers"
                  className="zh-textlink text-[#141210]"
                >
                  <span>Code FARM10 · 10% off</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            {/* Art Column */}
            <div className="relative flex items-center justify-center">
              {slide.isCutout ? (
                <div className="relative flex items-center justify-center w-full max-w-[280px] sm:max-w-[380px] lg:max-w-[420px] aspect-square mx-auto">
                  <div
                    className="absolute inset-4 rounded-full bg-[#ffdf23] border-2 border-[#141210]"
                    aria-hidden="true"
                  />
                  <div
                    className="absolute inset-0 rounded-full border-2 border-dashed border-[#4f1891]/45"
                    aria-hidden="true"
                  />
                  <img
                    src={slide.image}
                    alt={slide.imageAlt}
                    loading="eager"
                    className="relative z-10 h-[90%] w-auto object-contain drop-shadow-[0_24px_30px_rgba(20,18,16,0.3)]"
                  />
                  <span className="zdl__sticker !w-[68px] !h-[68px] sm:!w-[82px] sm:!h-[82px] !top-1 !right-1 sm:!top-2 sm:!right-2">
                    <strong className="zoff-font-display text-xl sm:text-2xl leading-none">
                      20%
                    </strong>
                    <span className="zoff-font-mono text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-wider">
                      off
                    </span>
                  </span>
                </div>
              ) : (
                <div className="w-full rounded-[24px] overflow-hidden border-[3px] border-[#141210] shadow-[6px_7px_0_#141210] bg-[#fbf7ee] aspect-[16/10]">
                  <img
                    src={slide.image}
                    alt={slide.imageAlt}
                    loading="eager"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Exact Zoff Carousel Controls */}
          <div className="mt-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Go to slide ${idx + 1}: ${s.title}`}
                  aria-current={idx === activeIdx ? "true" : undefined}
                  className={`h-2.5 rounded-full transition-all border border-[#141210] ${
                    idx === activeIdx
                      ? "w-8 bg-[#4f1891]"
                      : "w-2.5 bg-[#fff9dc] hover:bg-[#141210]/30"
                  }`}
                />
              ))}
              <span className="hero-counter ml-2">
                {String(activeIdx + 1).padStart(2, "0")} /{" "}
                {String(HERO_SLIDES.length).padStart(2, "0")}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prevSlide}
                className="zh-icon-btn bg-[#fff9dc] border-[#141210]"
                aria-label="Previous slide"
              >
                <ArrowLeft size={18} />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                className="zh-icon-btn bg-[#fff9dc] border-[#141210]"
                aria-label="Next slide"
              >
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Zoff USP Marquee Band (Swapped orange #E24504 -> Farminix purple #4F1891) */}
      <div className="usp-marquee select-none" aria-label="Why choose Farminix">
        <div className="usp-marquee__track">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="usp-marquee__group"
              aria-hidden={dup === 1 || undefined}
            >
              {USP_ITEMS.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="inline-flex items-center gap-8"
                >
                  <span>{item}</span>
                  <svg
                    className="usp-marquee__star"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 1c.6 5.6 4.4 9.4 11 11-6.6 1.6-10.4 5.4-11 11-.6-5.6-4.4-9.4-11-11 6.6-1.6 10.4-5.4 11-11z" />
                  </svg>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
