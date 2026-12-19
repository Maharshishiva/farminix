"use client";

import type {
  CSSProperties,
  KeyboardEvent,
  PointerEvent,
  TransitionEvent,
} from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import Image from "next/image";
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
  bgGradient?: string;
  scrimColor?: string;
  blendEdges?: boolean;
  bannerImage: string;
  mobileImage: string;
  imageAlt: string;
  isDarkBg?: boolean;
}

const AUTOPLAY_MS = 5500;

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "ambassador",
    eyebrow: "26 Kg Family Choice Rice · Available Now",
    title: "Pure grains.",
    accent: "Family choice.",
    subtitle:
      "Economical 26 Kg Farminix Family Choice Rice — aged, fluffy non-sticky grains Sortex cleaned and packed fresh at our Guntur mill.",
    ctaLabel: "Shop Family Choice Rice",
    ctaHref: "/product/farminix-family-choice-rice",
    bg: "#ffd819",
    bannerImage: "/sites/farminix/banner-hero-ambassador.webp",
    mobileImage: "/sites/farminix/promise-ambassador.webp",
    imageAlt:
      "Smiling Indian homemaker holding Farminix Family Choice Rice 26 Kg bag beside a brass bowl of rice",
  },
  {
    id: "chilly-powder",
    eyebrow: "Upcoming · Guntur Red Chilly Powder",
    title: "Guntur Red",
    accent: "Chilly Powder.",
    subtitle:
      "Vibrant crimson colour and authentic fiery Guntur heat — sun-dried chillies milled clean and arriving soon in our pure spice range.",
    ctaLabel: "View Red Chilly Powder",
    ctaHref: "/product/red-chilly-powder",
    bg: "#ece2f8",
    blendEdges: true,
    bannerImage: "/sites/farminix/banner-hero-chilly.webp",
    mobileImage: "/sites/farminix/mobile-chilly-ambassador.webp",
    imageAlt:
      "Smiling Indian homemaker holding Farminix Red Chilly Powder pouch beside a brass bowl of vibrant red chilli powder",
  },
  {
    id: "family-pouches",
    eyebrow: "Everyday Kitchen Staples",
    title: "Family meals.",
    accent: "One more bite.",
    subtitle:
      "Handpicked Cashew Nuts, unpolished Farm Dal, and 26 Kg Family Choice Rice made for everyday family tables.",
    ctaLabel: "Shop family packs",
    ctaHref: "/products?category=Grocery",
    bg: "#48227a",
    bgGradient:
      "linear-gradient(135deg, #361667 0%, #462078 52%, #5b328b 100%)",
    scrimColor: "#361665",
    blendEdges: true,
    bannerImage: "/sites/farminix/banner-hero-family.webp",
    mobileImage: "/sites/farminix/banner-hero-family.webp",
    imageAlt:
      "Farminix Cashew Nuts, Family Choice Rice 26 Kg bag, and Farm Dal pouches under warm lights",
    isDarkBg: true,
  },
  {
    id: "home-chef",
    eyebrow: "Home Chef Spotlight · Farminix",
    title: "Cook it. Plate it.",
    accent: "Celebrate it.",
    subtitle:
      "Fragrant green Cardamom Pods, Cloves, Cumin & pure staples packed clean so every recipe earns another helping.",
    ctaLabel: "Explore spices",
    ctaHref: "/products?category=Spices",
    bg: "#92e2c3",
    bannerImage: "/sites/farminix/banner-hero-chef.webp",
    mobileImage: "/sites/farminix/chef-spotlight.webp",
    imageAlt:
      "Indian home chef smiling while holding a Farminix Cardamom Pod pouch",
  },
];

const TRACK_SLIDES = [
  { key: "clone-last", slide: HERO_SLIDES[HERO_SLIDES.length - 1], isClone: true, realIndex: HERO_SLIDES.length - 1 },
  ...HERO_SLIDES.map((slide, idx) => ({
    key: slide.id,
    slide,
    isClone: false,
    realIndex: idx,
  })),
  { key: "clone-first", slide: HERO_SLIDES[0], isClone: true, realIndex: 0 },
];

const USP_ITEMS = [
  "Carefully sourced",
  "Sortex cleaned & sorted",
  "Zero synthetic polish",
  "26 Kg moisture-lock bags",
  "Direct from Guntur mill",
];

function loadAndDecodeImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.decoding = "sync";
    img.src = src;
    if (img.complete) {
      if (typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(resolve);
      } else {
        resolve();
      }
      return;
    }
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
  });
}

const PRELOADED_URLS = Array.from(
  new Set(HERO_SLIDES.flatMap((s) => [s.bannerImage, s.mobileImage]))
);

export function HeroCarousel() {
  for (const url of PRELOADED_URLS) {
    preload(url, {
      as: "image",
      fetchPriority:
        url === HERO_SLIDES[0].bannerImage || url === HERO_SLIDES[0].mobileImage
          ? "high"
          : "auto",
    });
  }

  const totalSlides = HERO_SLIDES.length;
  // Track includes [cloneLast, ...HERO_SLIDES, cloneFirst], so real index 0 sits at track index 1
  const [trackIdx, setTrackIdx] = useState(1);
  const [instant, setInstant] = useState(false);
  const [paused, setPaused] = useState(false);
  const [dragDx, setDragDx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number | null;
    startX: number;
    dx: number;
    moved: boolean;
  }>({ pointerId: null, startX: 0, dx: 0, moved: false });
  const suppressClickRef = useRef(false);
  const readyRef = useRef<Set<string>>(new Set());

  const activeIdx =
    ((trackIdx - 1) % totalSlides + totalSlides) % totalSlides;

  // Preload & decode all banner/mobile images in the background
  useEffect(() => {
    let active = true;
    const isDesktop =
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 1024px)").matches;
    const orderedUrls = [
      ...HERO_SLIDES.map((s) => (isDesktop ? s.bannerImage : s.mobileImage)),
      ...HERO_SLIDES.map((s) => (isDesktop ? s.mobileImage : s.bannerImage)),
    ];
    for (const url of Array.from(new Set(orderedUrls))) {
      void loadAndDecodeImage(url).then(() => {
        if (active) readyRef.current.add(url);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  // Re-enable CSS transition right after an instant clone-wrap jump paints
  useEffect(() => {
    if (!instant) return;
    const raf = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setInstant(false);
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [instant]);

  // Safety fallback to unwrap clone indices if transitionend is skipped (reduced motion / background tab)
  useEffect(() => {
    if (trackIdx >= 1 && trackIdx <= totalSlides) return;
    const timer = window.setTimeout(() => {
      setInstant(true);
      setTrackIdx((curr) =>
        curr <= 0 ? totalSlides : curr >= totalSlides + 1 ? 1 : curr
      );
    }, 920);
    return () => window.clearTimeout(timer);
  }, [trackIdx, totalSlides]);

  const handleTrackTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
    if (e.target !== trackRef.current || e.propertyName !== "transform") {
      return;
    }
    if (trackIdx <= 0) {
      setInstant(true);
      setTrackIdx(totalSlides);
    } else if (trackIdx >= totalSlides + 1) {
      setInstant(true);
      setTrackIdx(1);
    }
  };

  const stepBy = useCallback(
    (delta: number) => {
      setInstant(false);
      setTrackIdx((curr) => {
        if (curr <= 0 || curr >= totalSlides + 1) return curr;
        return curr + delta;
      });
    },
    [totalSlides]
  );

  const goToRealSlide = useCallback(
    (realIdx: number) => {
      const normalized = ((realIdx % totalSlides) + totalSlides) % totalSlides;
      setInstant(false);
      setTrackIdx(normalized + 1);
    },
    [totalSlides]
  );

  // Reduced-motion autoplay fallback (normal mode is driven by the synced CSS progress bar animationend)
  useEffect(() => {
    if (paused || isDragging) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) return;
    const id = window.setTimeout(() => {
      stepBy(1);
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [paused, isDragging, trackIdx, stepBy]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      dx: 0,
      moved: false,
    };
    suppressClickRef.current = false;
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    if (state.pointerId !== e.pointerId) return;
    const dx = e.clientX - state.startX;
    if (!state.moved && Math.abs(dx) > 10) {
      state.moved = true;
      suppressClickRef.current = true;
      setIsDragging(true);
      try {
        viewportRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if element is unmounted/unavailable
      }
    }
    if (state.moved) {
      state.dx = dx;
      setDragDx(dx);
    }
  };

  const finishDrag = (e: PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    if (state.pointerId !== e.pointerId) return;
    const dx = state.dx;
    const width = viewportRef.current?.clientWidth || 800;
    const threshold = Math.min(80, width * 0.12);

    dragRef.current = { pointerId: null, startX: 0, dx: 0, moved: false };
    setIsDragging(false);
    setDragDx(0);

    if (state.moved && Math.abs(dx) > threshold) {
      stepBy(dx < 0 ? 1 : -1);
    }
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 60);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepBy(1);
    }
  };

  if (!HERO_CONFIG.enabled) return null;

  const activeSlide = HERO_SLIDES[activeIdx];
  const trackTransform = isDragging
    ? `translate3d(calc(-${trackIdx * 100}% + ${dragDx}px), 0, 0)`
    : `translate3d(-${trackIdx * 100}%, 0, 0)`;

  return (
    <>
      <section
        className={`hero-shell${paused ? " is-paused" : ""}`}
        style={
          {
            backgroundColor: activeSlide.bg,
            "--hero-dur": `${AUTOPLAY_MS}ms`,
          } as CSSProperties
        }
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setPaused(false);
          }
        }}
        onKeyDown={handleKeyDown}
        aria-roledescription="carousel"
        aria-label="Featured Farminix banners"
      >
        <div
          ref={viewportRef}
          className="hero-track-viewport"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onClickCapture={(e) => {
            if (suppressClickRef.current) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
        >
          <div
            ref={trackRef}
            data-hero-track="true"
            onTransitionEnd={handleTrackTransitionEnd}
            className={`hero-track${instant ? " is-instant" : ""}${
              isDragging ? " is-dragging" : ""
            }`}
            style={{ transform: trackTransform }}
          >
            {TRACK_SLIDES.map(({ key, slide: s, isClone, realIndex }) => {
              const isMainHeading = !isClone && realIndex === 0;
              const headingClass =
                "zoff-font-display text-[clamp(34px,5.4vw,80px)] leading-[0.96] tracking-[0.005em] text-[#fff9dc]";
              const headingStyle: CSSProperties = {
                WebkitTextStroke: s.isDarkBg
                  ? "0.02em #141210"
                  : "0.02em #4f1891",
                paintOrder: "stroke fill",
                textShadow: s.isDarkBg
                  ? "0.012em 0.014em 0 #141210, 0.024em 0.028em 0 #141210, 0.036em 0.042em 0 #141210, 0.048em 0.056em 0 #141210, 0.06em 0.07em 0 #141210"
                  : "0.012em 0.014em 0 #4f1891, 0.024em 0.028em 0 #4f1891, 0.036em 0.042em 0 #4f1891, 0.048em 0.056em 0 #4f1891, 0.06em 0.07em 0 #4f1891, 0.072em 0.084em 0 #4f1891",
              };

              return (
                <div
                  key={key}
                  className="hero-slide-panel"
                  style={{
                    backgroundColor: s.bg,
                    backgroundImage: s.bgGradient || "none",
                  }}
                  aria-hidden={isClone || realIndex !== activeIdx || undefined}
                >
                  {/* Full-Bleed Right-Aligned Desktop Banner Art */}
                  <div
                    className="hidden lg:block hero-banner-layer"
                    aria-hidden="true"
                  >
                    <Image
                      src={s.bannerImage}
                      alt=""
                      width={1600}
                      height={900}
                      loading="eager"
                      decoding="sync"
                      draggable={false}
                      fetchPriority={realIndex === 0 ? "high" : "auto"}
                      onLoad={() => {
                        readyRef.current.add(s.bannerImage);
                      }}
                      className={`hero-banner-img${
                        s.blendEdges ? " hero-banner-img--blend" : ""
                      }`}
                    />
                    <div
                      className="hero-banner-scrim"
                      style={{
                        background: `linear-gradient(90deg, ${
                          s.scrimColor || s.bg
                        } 0%, ${s.scrimColor || s.bg} 34%, ${
                          s.scrimColor || s.bg
                        }cc 42%, transparent 50%)`,
                      }}
                    />
                  </div>

                  {/* Copy + Mobile Visual Sliding Together as One Banner */}
                  <div className="hero-viewport relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.28fr)_0.72fr] gap-4 lg:gap-8 items-center lg:min-h-[380px] xl:min-h-[430px]">
                      <div className="space-y-3 sm:space-y-4 lg:space-y-5 text-left relative z-10">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 lg:px-4 lg:py-2 zoff-font-mono text-[10.5px] lg:text-[11.5px] font-medium tracking-[0.16em] uppercase ${
                            s.isDarkBg
                              ? "bg-[#ffd426] text-[#141210]"
                              : "bg-[#141210] text-[#fff9dc]"
                          }`}
                        >
                          <span
                            className={
                              s.isDarkBg ? "text-[#4f1891]" : "text-[#ffd426]"
                            }
                            aria-hidden="true"
                          >
                            ●
                          </span>
                          {s.eyebrow}
                        </span>

                        {isMainHeading ? (
                          <h1 className={headingClass} style={headingStyle}>
                            {s.title}
                            <span
                              className={`block mt-1 ${
                                s.isDarkBg
                                  ? "text-[#ffd426]"
                                  : "text-[#fff9dc]"
                              }`}
                            >
                              {s.accent}
                            </span>
                          </h1>
                        ) : (
                          <h2 className={headingClass} style={headingStyle}>
                            {s.title}
                            <span
                              className={`block mt-1 ${
                                s.isDarkBg
                                  ? "text-[#ffd426]"
                                  : "text-[#fff9dc]"
                              }`}
                            >
                              {s.accent}
                            </span>
                          </h2>
                        )}

                        <p
                          className={`text-[14px] sm:text-[15.5px] lg:text-[18.5px] xl:text-[20px] leading-[1.46] max-w-[42ch] lg:max-w-[46ch] font-medium ${
                            s.isDarkBg
                              ? "text-[#fff9dc]/90"
                              : "text-[#141210]/85"
                          }`}
                        >
                          {s.subtitle}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 lg:gap-6 pt-1 lg:pt-2">
                          <Link
                            href={s.ctaHref}
                            tabIndex={isClone || realIndex !== activeIdx ? -1 : undefined}
                            draggable={false}
                            className={`${
                              s.isDarkBg ? "zh-btn--paper" : "zh-btn"
                            } lg:min-h-[56px] lg:px-8 lg:text-[16px]`}
                          >
                            <span>{s.ctaLabel}</span>
                            <ArrowRight size={19} />
                          </Link>
                          <Link
                            href="/offers"
                            tabIndex={isClone || realIndex !== activeIdx ? -1 : undefined}
                            draggable={false}
                            className={`zh-textlink lg:text-[13px] ${
                              s.isDarkBg
                                ? "zh-textlink--light"
                                : "text-[#141210]"
                            }`}
                          >
                            <span>Code FARM10 · 10% off</span>
                            <ArrowRight size={15} />
                          </Link>
                        </div>
                      </div>

                      {/* Mobile / Tablet Slide Visual */}
                      <div className="lg:hidden relative flex items-center justify-center pt-0.5 h-[185px] sm:h-[235px]">
                        <Image
                          src={s.mobileImage}
                          alt={isClone ? "" : s.imageAlt}
                          width={760}
                          height={895}
                          loading="eager"
                          decoding="sync"
                          draggable={false}
                          fetchPriority={realIndex === 0 ? "high" : "auto"}
                          className={`w-full h-full max-w-[290px] sm:max-w-[380px] object-contain mx-auto${
                            s.blendEdges ? " hero-mobile-img--blend" : ""
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fixed Zoff Carousel Controls + Progress Counter Pill Overlaid Cleanly */}
        <div className="hero-controls-bar">
          <div className="store-container pr-1 sm:pr-4 lg:pr-20 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto min-w-0">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToRealSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}: ${s.title}`}
                  aria-current={idx === activeIdx ? "true" : undefined}
                  className={`h-2.5 rounded-full transition-all border border-[#141210] shrink-0 ${
                    idx === activeIdx
                      ? activeSlide.isDarkBg
                        ? "w-6 sm:w-8 bg-[#ffd426]"
                        : "w-6 sm:w-8 bg-[#4f1891]"
                      : "w-2.5 bg-[#fff9dc] hover:bg-[#fff9dc]/70"
                  }`}
                />
              ))}
              <span className="hero-counter ml-1 sm:ml-2 shrink-0">
                {String(activeIdx + 1).padStart(2, "0")} /{" "}
                {String(totalSlides).padStart(2, "0")}
                <span className="hero-progress" aria-hidden="true">
                  <i
                    key={activeIdx}
                    className="is-running"
                    onAnimationEnd={() => {
                      if (!paused && !isDragging) stepBy(1);
                    }}
                  />
                </span>
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto shrink-0">
              <button
                type="button"
                onClick={() => stepBy(-1)}
                className="zh-icon-btn hero-arrow-btn bg-[#fff9dc] border-[#141210]"
                aria-label="Previous slide"
              >
                <ArrowLeft size={17} />
              </button>
              <button
                type="button"
                onClick={() => stepBy(1)}
                className="zh-icon-btn hero-arrow-btn bg-[#fff9dc] border-[#141210]"
                aria-label="Next slide"
              >
                <ArrowRight size={17} />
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
