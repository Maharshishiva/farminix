"use client";

import type {
  CSSProperties,
  KeyboardEvent,
  PointerEvent,
  TransitionEvent,
} from "react";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { preload } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { HERO_CONFIG } from "@/lib/farminix/data";
import { useStore } from "./StoreContext";

interface HeroSlide {
  id: string;
  eyebrow: string;
  mobileEyebrow: string;
  title: string;
  accent: string;
  subtitle: string;
  mobileSubtitle: string;
  ctaLabel: string;
  ctaHref: string;
  bg: string;
  headerBg?: string;
  bgGradient?: string;
  scrimColor?: string;
  blendEdges?: boolean;
  blendMobileEdges?: boolean;
  mobileLayout: "split" | "centered";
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
    mobileEyebrow: "Available Now",
    title: "Pure grains.",
    accent: "Family choice.",
    subtitle:
      "Economical 26 Kg Farminix Family Choice Rice — aged, fluffy non-sticky grains Sortex cleaned and packed fresh at our Guntur mill.",
    mobileSubtitle: "26 Kg aged, Sortex cleaned rice from Guntur.",
    ctaLabel: "Shop Family Choice Rice",
    ctaHref: "/product/farminix-family-choice-rice",
    bg: "#ffd819",
    blendMobileEdges: true,
    mobileLayout: "split",
    bannerImage: "/sites/farminix/banner-hero-ambassador.webp",
    mobileImage: "/sites/farminix/promise-ambassador.webp",
    imageAlt:
      "Smiling Indian homemaker holding Farminix Family Choice Rice 26 Kg bag beside a brass bowl of rice",
  },
  {
    id: "chilly-powder",
    eyebrow: "Upcoming · Guntur Red Chilly Powder",
    mobileEyebrow: "Upcoming Spice",
    title: "Guntur Red",
    accent: "Chilly Powder.",
    subtitle:
      "Vibrant crimson colour and authentic fiery Guntur heat — sun-dried chillies milled clean and arriving soon in our pure spice range.",
    mobileSubtitle: "Vibrant crimson heat from Guntur chillies.",
    ctaLabel: "View Red Chilly Powder",
    ctaHref: "/product/red-chilly-powder",
    bg: "#ece2f8",
    blendEdges: true,
    mobileLayout: "split",
    bannerImage: "/sites/farminix/banner-hero-chilly.webp",
    mobileImage: "/sites/farminix/mobile-chilly-ambassador.webp",
    imageAlt:
      "Smiling Indian homemaker holding Farminix Red Chilly Powder pouch beside a brass bowl of vibrant red chilli powder",
  },
  {
    id: "family-pouches",
    eyebrow: "Everyday Kitchen Staples",
    mobileEyebrow: "Everyday Staples",
    title: "Family meals.",
    accent: "One more bite.",
    subtitle:
      "Handpicked Cashew Nuts, unpolished Farm Dal, and 26 Kg Family Choice Rice made for everyday family tables.",
    mobileSubtitle: "Rice, Cashews & unpolished Farm Dal.",
    ctaLabel: "Shop family packs",
    ctaHref: "/products?category=Grocery",
    bg: "#48227a",
    headerBg: "#421f76",
    bgGradient:
      "linear-gradient(180deg, #421f76 0%, #4e2680 58%, #5f338d 100%)",
    scrimColor: "#421f76",
    blendEdges: true,
    mobileLayout: "centered",
    bannerImage: "/sites/farminix/banner-hero-family.webp",
    mobileImage: "/sites/farminix/mobile-hero-family.webp",
    imageAlt:
      "Farminix Cashew Nuts, Family Choice Rice 26 Kg bag, and Farm Dal pouches under warm lights",
    isDarkBg: true,
  },
  {
    id: "home-chef",
    eyebrow: "Home Chef Spotlight · Farminix",
    mobileEyebrow: "Home Chef Pick",
    title: "Cook it. Plate it.",
    accent: "Celebrate it.",
    subtitle:
      "Fragrant green Cardamom Pods, Cloves, Cumin & pure staples packed clean so every recipe earns another helping.",
    mobileSubtitle: "Fragrant Cardamom, Cloves & pure spices.",
    ctaLabel: "Explore spices",
    ctaHref: "/products?category=Spices",
    bg: "#92e2c3",
    blendMobileEdges: true,
    mobileLayout: "split",
    bannerImage: "/sites/farminix/banner-hero-chef.webp",
    mobileImage: "/sites/farminix/chef-spotlight.webp",
    imageAlt:
      "Indian home chef smiling while holding a Farminix Cardamom Pod pouch",
  },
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

const subscribeDesktop = (onChange: () => void) => {
  const mq = window.matchMedia("(min-width: 1024px)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const getDesktopSnapshot = () => window.matchMedia("(min-width: 1024px)").matches;
const getDesktopServerSnapshot = () => true;

export function HeroCarousel() {
  const { siteConfig } = useStore();
  const isDesktopViewport = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot
  );
  const heroCfg = siteConfig.hero;
  const slides = useMemo<HeroSlide[]>(() => {
    const base = HERO_SLIDES[0];
    const nextFirst: HeroSlide = {
      ...base,
      bannerImage: heroCfg.bannerImage?.trim() || base.bannerImage,
      imageAlt:
        heroCfg.altText && heroCfg.altText !== HERO_CONFIG.altText
          ? heroCfg.altText
          : base.imageAlt,
      ctaLabel:
        heroCfg.buttonText && heroCfg.buttonText !== HERO_CONFIG.buttonText
          ? heroCfg.buttonText
          : base.ctaLabel,
      ctaHref:
        heroCfg.shopNowUrl && heroCfg.shopNowUrl !== HERO_CONFIG.shopNowUrl
          ? heroCfg.shopNowUrl
          : base.ctaHref,
    };
    return [nextFirst, ...HERO_SLIDES.slice(1)];
  }, [heroCfg.altText, heroCfg.bannerImage, heroCfg.buttonText, heroCfg.shopNowUrl]);

  const trackSlides = useMemo(
    () => [
      {
        key: "clone-last",
        slide: slides[slides.length - 1],
        isClone: true,
        realIndex: slides.length - 1,
      },
      ...slides.map((slide, idx) => ({
        key: slide.id,
        slide,
        isClone: false,
        realIndex: idx,
      })),
      { key: "clone-first", slide: slides[0], isClone: true, realIndex: 0 },
    ],
    [slides]
  );

  for (const url of PRELOADED_URLS) {
    preload(url, {
      as: "image",
      fetchPriority:
        url === HERO_SLIDES[0].bannerImage || url === HERO_SLIDES[0].mobileImage
          ? "high"
          : "auto",
    });
  }

  const totalSlides = slides.length;
  // Track includes [cloneLast, ...HERO_SLIDES, cloneFirst], so real index 0 sits at track index 1
  const [trackIdx, setTrackIdx] = useState(1);
  const [instant, setInstant] = useState(false);
  const [paused, setPaused] = useState(false);
  const [offscreenPaused, setOffscreenPaused] = useState(false);
  const [dragDx, setDragDx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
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

  // Sync sticky top header background, contrast theme & mobile theme-color with active hero slide
  useEffect(() => {
    const slide = slides[activeIdx];
    const headerColor = slide.headerBg || slide.bg;
    const root = document.documentElement;
    root.style.setProperty("--hero-header-bg", headerColor);
    root.dataset.heroBg = headerColor;
    root.dataset.heroDark = slide.isDarkBg ? "true" : "false";
    if (root.dataset.headerSynced !== "false") {
      let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.name = "theme-color";
        document.head.appendChild(meta);
      }
      meta.content = headerColor;
    }
  }, [activeIdx, slides]);

  useEffect(() => {
    return () => {
      const root = document.documentElement;
      root.style.removeProperty("--hero-header-bg");
      delete root.dataset.heroBg;
      delete root.dataset.heroDark;
      const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
      if (meta) meta.content = "#fbf7ee";
    };
  }, []);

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

  // Pause hero autoplay when scrolled offscreen or tab is hidden (exact Zoff behavior)
  useEffect(() => {
    const heroEl = heroRef.current;
    let isVisible = true;
    const sync = () => setOffscreenPaused(!isVisible || document.hidden);

    const onVisibility = () => sync();
    document.addEventListener("visibilitychange", onVisibility);

    let observer: IntersectionObserver | null = null;
    if (heroEl && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          isVisible = Boolean(entries[0]?.isIntersecting);
          sync();
        },
        { threshold: 0.25 }
      );
      observer.observe(heroEl);
    }

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
    };
  }, []);

  // Reduced-motion autoplay fallback (normal mode is driven by the synced CSS progress bar animationend)
  useEffect(() => {
    if (paused || offscreenPaused || isDragging) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) return;
    const id = window.setTimeout(() => {
      stepBy(1);
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [paused, offscreenPaused, isDragging, trackIdx, stepBy]);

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

  if (!heroCfg.enabled) return null;

  const activeSlide = slides[activeIdx];
  const trackTransform = isDragging
    ? `translate3d(calc(-${trackIdx * 100}% + ${dragDx}px), 0, 0)`
    : `translate3d(-${trackIdx * 100}%, 0, 0)`;

  return (
    <>
      <section
        ref={heroRef}
        className={`hero-shell${paused || offscreenPaused ? " is-paused" : ""}`}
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
            {trackSlides.map(({ key, slide: s, isClone, realIndex }) => {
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
                  className={`hero-slide-panel${!isClone && realIndex === activeIdx ? " is-active" : ""}`}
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
                  {/* Compact Zoff-Style Mobile Banner (<1024px) */}
                  <div className="lg:hidden hero-mobile-banner">
                    {s.mobileLayout === "centered" ? (
                      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-1.5 px-10 py-2.5 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 zoff-font-mono text-[9px] font-semibold tracking-[0.14em] uppercase ${
                              s.isDarkBg
                                ? "bg-[#ffd426] text-[#141210]"
                                : "bg-[#141210] text-[#fff9dc]"
                            }`}
                          >
                            {s.mobileEyebrow}
                          </span>
                          {isMainHeading && !isDesktopViewport ? (
                            <h1
                              className="zoff-font-display text-[clamp(26px,7.2vw,36px)] leading-[0.94] tracking-[0.005em] text-[#fff9dc]"
                              style={headingStyle}
                            >
                              {s.title}{" "}
                              <span
                                className={`block ${
                                  s.isDarkBg
                                    ? "text-[#ffd426]"
                                    : "text-[#fff9dc]"
                                }`}
                              >
                                {s.accent}
                              </span>
                            </h1>
                          ) : (
                            <h2
                              className="zoff-font-display text-[clamp(26px,7.2vw,36px)] leading-[0.94] tracking-[0.005em] text-[#fff9dc]"
                              style={headingStyle}
                            >
                              {s.title}{" "}
                              <span
                                className={`block ${
                                  s.isDarkBg
                                    ? "text-[#ffd426]"
                                    : "text-[#fff9dc]"
                                }`}
                              >
                                {s.accent}
                              </span>
                            </h2>
                          )}
                        </div>

                        <div className="relative flex h-[146px] w-full max-w-[260px] items-center justify-center sm:h-[195px] sm:max-w-[320px]">
                          <Image
                            src={s.mobileImage}
                            alt={isClone ? "" : s.imageAlt}
                            width={970}
                            height={790}
                            loading="eager"
                            decoding="sync"
                            draggable={false}
                            fetchPriority={realIndex === 0 ? "high" : "auto"}
                            className="h-full w-full object-contain hero-mobile-center-img--blend"
                          />
                        </div>

                        <Link
                          href={s.ctaHref}
                          tabIndex={
                            isClone || realIndex !== activeIdx ? -1 : undefined
                          }
                          draggable={false}
                          className={`${
                            s.isDarkBg ? "zh-btn--paper" : "zh-btn"
                          } hero-mobile-cta`}
                        >
                          <span>{s.ctaLabel}</span>
                          <ArrowRight size={14} />
                        </Link>
                      </div>
                    ) : (
                      <div className="relative h-full w-full overflow-hidden">
                        {/* Right-Anchored Full-Height Ambassador Visual */}
                        <div
                          className="pointer-events-none absolute inset-y-0 right-0 flex w-[52%] items-end justify-end sm:w-[50%]"
                          aria-hidden="true"
                        >
                          <Image
                            src={s.mobileImage}
                            alt={isClone ? "" : s.imageAlt}
                            width={760}
                            height={895}
                            loading="eager"
                            decoding="sync"
                            draggable={false}
                            fetchPriority={realIndex === 0 ? "high" : "auto"}
                            className={`h-[94%] w-auto max-w-none translate-x-[10%] object-contain object-bottom sm:h-[97%] sm:translate-x-[2%]${
                              s.blendEdges || s.blendMobileEdges
                                ? " hero-mobile-split-img--blend"
                                : ""
                            }`}
                          />
                        </div>

                        {/* Soft left scrim keeping copy readable without washing over the product bag */}
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background: `linear-gradient(90deg, ${s.bg} 0%, ${s.bg} 38%, ${s.bg}cc 47%, transparent 59%)`,
                          }}
                          aria-hidden="true"
                        />

                        {/* Left Column Copy */}
                        <div className="relative z-10 flex h-full w-[56%] max-w-[205px] flex-col items-start justify-center gap-2 pl-8 pr-1 sm:w-[58%] sm:max-w-[360px] sm:pl-14">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#141210] px-2.5 py-1 zoff-font-mono text-[8.5px] font-semibold tracking-[0.12em] uppercase text-[#fff9dc] whitespace-nowrap">
                            <span
                              className="text-[#ffd426]"
                              aria-hidden="true"
                            >
                              ●
                            </span>
                            {s.mobileEyebrow}
                          </span>

                          {isMainHeading && !isDesktopViewport ? (
                            <h1
                              className="zoff-font-display text-[clamp(21px,5.6vw,38px)] leading-[0.95] tracking-[0.005em] text-[#fff9dc]"
                              style={headingStyle}
                            >
                              <span className="block whitespace-nowrap">
                                {s.title}
                              </span>
                              <span className="block mt-0.5 text-[#fff9dc] whitespace-nowrap">
                                {s.accent}
                              </span>
                            </h1>
                          ) : (
                            <h2
                              className="zoff-font-display text-[clamp(21px,5.6vw,38px)] leading-[0.95] tracking-[0.005em] text-[#fff9dc]"
                              style={headingStyle}
                            >
                              <span className="block whitespace-nowrap">
                                {s.title}
                              </span>
                              <span className="block mt-0.5 text-[#fff9dc] whitespace-nowrap">
                                {s.accent}
                              </span>
                            </h2>
                          )}

                          <p className="text-[10.5px] sm:text-[13.5px] leading-[1.35] font-medium text-[#141210]/90 max-w-[18ch] sm:max-w-[22ch]">
                            {s.mobileSubtitle}
                          </p>

                          <Link
                            href={s.ctaHref}
                            tabIndex={
                              isClone || realIndex !== activeIdx
                                ? -1
                                : undefined
                            }
                            draggable={false}
                            className="zh-btn hero-mobile-cta mt-0.5"
                          >
                            <span>
                              {s.id === "ambassador"
                                ? "Shop rice"
                                : s.id === "chilly-powder"
                                ? "View spice"
                                : "Explore spices"}
                            </span>
                            <ArrowRight size={14} />
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Desktop Banner Copy (>=1024px) */}
                  <div className="hidden lg:block hero-viewport relative z-10">
                    <div className="grid grid-cols-[minmax(0,1.28fr)_0.72fr] gap-8 items-center min-h-[380px] xl:min-h-[430px]">
                      <div className="space-y-5 text-left relative z-10">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 zoff-font-mono text-[11.5px] font-medium tracking-[0.16em] uppercase ${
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

                        {isMainHeading && isDesktopViewport ? (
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
                          className={`text-[18.5px] xl:text-[20px] leading-[1.46] max-w-[46ch] font-medium ${
                            s.isDarkBg
                              ? "text-[#fff9dc]/90"
                              : "text-[#141210]/85"
                          }`}
                        >
                          {s.subtitle}
                        </p>

                        <div className="flex flex-wrap items-center gap-6 pt-2">
                          <Link
                            href={s.ctaHref}
                            tabIndex={
                              isClone || realIndex !== activeIdx
                                ? -1
                                : undefined
                            }
                            draggable={false}
                            className={`${
                              s.isDarkBg ? "zh-btn--paper" : "zh-btn"
                            } min-h-[56px] px-8 text-[16px]`}
                          >
                            <span>{s.ctaLabel}</span>
                            <ArrowRight size={19} />
                          </Link>
                          <Link
                            href="/offers"
                            tabIndex={
                              isClone || realIndex !== activeIdx
                                ? -1
                                : undefined
                            }
                            draggable={false}
                            className={`zh-textlink text-[13px] ${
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
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile Edge Arrows + Slim Bottom Autoplay Progress (Exact Zoff Mobile Style) */}
        <button
          type="button"
          onClick={() => stepBy(-1)}
          className="lg:hidden hero-mobile-arrow hero-mobile-arrow--prev"
          aria-label="Previous slide"
        >
          <ArrowLeft size={16} />
        </button>
        <button
          type="button"
          onClick={() => stepBy(1)}
          className="lg:hidden hero-mobile-arrow hero-mobile-arrow--next"
          aria-label="Next slide"
        >
          <ArrowRight size={16} />
        </button>
        <span className="lg:hidden hero-mobile-progress" aria-hidden="true">
          <i
            key={`m-${activeIdx}`}
            className="is-running"
            onAnimationEnd={() => {
              if (!paused && !offscreenPaused && !isDragging) stepBy(1);
            }}
          />
        </span>

        {/* Desktop Carousel Controls + Progress Counter Pill Overlaid Cleanly */}
        <div className="hidden lg:block hero-controls-bar">
          <div className="store-container pr-1 sm:pr-4 lg:pr-20 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto min-w-0">
              {slides.map((s, idx) => (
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
