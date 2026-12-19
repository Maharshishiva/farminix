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
  bannerImage: string;
  mobileImage: string;
  imageAlt: string;
  isDarkBg?: boolean;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "ambassador",
    eyebrow: "Farm to Family · Guntur Harvest",
    title: "Real grains.",
    accent: "Pure masalas.",
    subtitle:
      "Honest farm-fresh staples, 26 Kg Family Choice Rice & pure spices packed directly at our Guntur Sortex mill.",
    ctaLabel: HERO_CONFIG.buttonText || "Shop now",
    ctaHref: HERO_CONFIG.shopNowUrl || "/products",
    bg: "#feda20",
    bannerImage: "/sites/farminix/banner-hero-ambassador.webp",
    mobileImage: "/sites/farminix/promise-ambassador.webp",
    imageAlt:
      "Smiling Indian homemaker holding Farminix Spices beside Family Choice Rice, Red Chilly, and Turmeric packs",
  },
  {
    id: "spices-range",
    eyebrow: "Whole, Powdered & Blended",
    title: "Spices with",
    accent: "nothing to hide.",
    subtitle:
      "Explore Farminix Family Choice Rice, Guntur Red Chilly Powder, Golden Turmeric & Whole Spices in live seal-fresh pouches.",
    ctaLabel: "Shop all spices",
    ctaHref: "/products?category=Powders",
    bg: "#eadbfa",
    bannerImage: "/sites/farminix/banner-hero-range.webp",
    mobileImage: "/sites/farminix/banner-hero-range.webp",
    imageAlt:
      "Farminix Family Choice Rice 26 Kg sack, Turmeric Powder, Red Chilly Powder, and Whole Spices standing packs",
  },
  {
    id: "family-pouches",
    eyebrow: "Everyday Kitchen Staples",
    title: "Family meals.",
    accent: "One more bite.",
    subtitle:
      "Unpolished farm dals, handpicked cashews & dry fruits, and 26 Kg Family Choice Rice made for everyday celebrations.",
    ctaLabel: "Shop family packs",
    ctaHref: "/products?category=Grocery",
    bg: "#3c1673",
    bannerImage: "/sites/farminix/banner-hero-family.webp",
    mobileImage: "/sites/farminix/banner-hero-family.webp",
    imageAlt:
      "Farminix Cashews & Dry Fruits, Family Choice Rice, and Unpolished Dal pouches under warm lights",
    isDarkBg: true,
  },
  {
    id: "home-chef",
    eyebrow: "Home Chef Spotlight · Farminix",
    title: "Cook it. Plate it.",
    accent: "Celebrate it.",
    subtitle:
      "Aromatic whole spices, bold chillies & pure oils packed clean so every home recipe earns another helping.",
    ctaLabel: "Explore whole spices",
    ctaHref: "/products?category=Spices",
    bg: "#92e1c7",
    bannerImage: "/sites/farminix/banner-hero-chef.webp",
    mobileImage: "/sites/farminix/chef-spotlight.webp",
    imageAlt:
      "Indian home chef smiling while holding a Farminix Whole Spices pouch",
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
    setActiveIdx(
      (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
    );
  const nextSlide = () =>
    setActiveIdx((prev) => (prev + 1) % HERO_SLIDES.length);

  return (
    <>
      <section
        className="hero-shell"
        style={{ backgroundColor: slide.bg }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        aria-label="Featured Farminix banners"
      >
        {/* Seamless Full-Bleed Right-Aligned Desktop Banner Art matching Zoff Foods */}
        <div
          className="hidden lg:block hero-banner-layer"
          aria-hidden="true"
        >
          <img
            src={slide.bannerImage}
            alt=""
            loading="eager"
            className="hero-banner-img"
          />
          <div
            className="hero-banner-scrim"
            style={{
              background: `linear-gradient(90deg, ${slide.bg} 0%, ${slide.bg} 34%, ${slide.bg}d9 43%, transparent 56%)`,
            }}
          />
        </div>

        <div className="hero-viewport relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.92fr)_1.08fr] gap-5 lg:gap-10 items-center lg:min-h-[480px]">
            {/* Copy Column */}
            <div className="space-y-4 sm:space-y-5 text-left relative z-10">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 zoff-font-mono text-[10.5px] font-medium tracking-[0.16em] uppercase ${
                  slide.isDarkBg
                    ? "bg-[#ffd426] text-[#141210]"
                    : "bg-[#141210] text-[#fff9dc]"
                }`}
              >
                <span
                  className={slide.isDarkBg ? "text-[#4f1891]" : "text-[#ffd426]"}
                  aria-hidden="true"
                >
                  ●
                </span>
                {slide.eyebrow}
              </span>

              <h1
                className="zoff-font-display text-[clamp(42px,6vw,78px)] leading-[0.98] tracking-[0.005em] text-[#fff9dc]"
                style={{
                  WebkitTextStroke: slide.isDarkBg
                    ? "0.02em #141210"
                    : "0.02em #4f1891",
                  paintOrder: "stroke fill",
                  textShadow: slide.isDarkBg
                    ? "0.012em 0.014em 0 #141210, 0.024em 0.028em 0 #141210, 0.036em 0.042em 0 #141210, 0.048em 0.056em 0 #141210, 0.06em 0.07em 0 #141210"
                    : "0.012em 0.014em 0 #4f1891, 0.024em 0.028em 0 #4f1891, 0.036em 0.042em 0 #4f1891, 0.048em 0.056em 0 #4f1891, 0.06em 0.07em 0 #4f1891, 0.072em 0.084em 0 #4f1891",
                }}
              >
                {slide.title}
                <span
                  className={`block mt-1 ${
                    slide.isDarkBg ? "text-[#ffd426]" : "text-[#fff9dc]"
                  }`}
                >
                  {slide.accent}
                </span>
              </h1>

              <p
                className={`text-[15.5px] sm:text-[17.5px] leading-[1.5] max-w-[42ch] font-medium ${
                  slide.isDarkBg ? "text-[#fff9dc]/90" : "text-[#141210]/85"
                }`}
              >
                {slide.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href={slide.ctaHref}
                  className={slide.isDarkBg ? "zh-btn--paper" : "zh-btn"}
                >
                  <span>{slide.ctaLabel}</span>
                  <ArrowRight size={18} />
                </Link>
                <Link
                  href="/offers"
                  className={`zh-textlink ${
                    slide.isDarkBg ? "zh-textlink--light" : "text-[#141210]"
                  }`}
                >
                  <span>Code FARM10 · 10% off</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            {/* Seamless Mobile / Tablet Hero Visual (desktop art renders edge-to-edge above) */}
            <div className="lg:hidden relative flex items-center justify-center pt-1">
              <img
                src={slide.mobileImage}
                alt={slide.imageAlt}
                loading="eager"
                className="w-full max-w-[460px] max-h-[300px] sm:max-h-[360px] object-contain mx-auto"
              />
            </div>
          </div>

          {/* Exact Zoff Carousel Controls */}
          <div className="mt-5 lg:mt-6 flex items-center justify-between gap-4 relative z-10">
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
                      ? slide.isDarkBg
                        ? "w-8 bg-[#ffd426]"
                        : "w-8 bg-[#4f1891]"
                      : "w-2.5 bg-[#fff9dc] hover:bg-[#fff9dc]/70"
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

      {/* Zoff USP Marquee Band (Farminix purple #4F1891) */}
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
