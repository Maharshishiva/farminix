"use client";

import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "./ProductCard";
import { useStore } from "./StoreContext";

interface OrbitGeometry {
  card: number;
  gap: number;
}

function getOrbitGeometry(width: number): OrbitGeometry {
  if (width < 700) {
    return {
      card: Math.min(272, Math.max(220, Math.round(width * 0.68))),
      gap: 12,
    };
  }
  if (width < 1024) {
    return { card: 292, gap: 20 };
  }
  return { card: 312, gap: 26 };
}

/* Mirrors Zoff's centered "orbit" Bestsellers spotlight carousel — driven by touch swipe, mouse drag, and horizontal scroll */
export function PopularProducts() {
  const { allProducts, siteConfig } = useStore();
  const popCfg = siteConfig.popularProducts;

  const primaryFeatured = useMemo(
    () =>
      popCfg.featuredProductIds
        .map((id) => allProducts.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p && p.enabled)),
    [allProducts, popCfg.featuredProductIds]
  );

  const extraPantry = useMemo(
    () =>
      allProducts.filter(
        (p) => p.enabled && !popCfg.featuredProductIds.includes(p.id)
      ),
    [allProducts, popCfg.featuredProductIds]
  );

  // Put products with real photography first so the opening spotlight looks vibrant
  const orderedProducts = useMemo(
    () => [
      ...primaryFeatured,
      ...extraPantry.filter((p) => p.image),
      ...extraPantry.filter((p) => !p.image),
    ],
    [primaryFeatured, extraPantry]
  );

  const count = orderedProducts.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [geometry, setGeometry] = useState<OrbitGeometry>({
    card: 312,
    gap: 26,
  });
  const [orbitHeight, setOrbitHeight] = useState<number>(496);
  const [cardHeight, setCardHeight] = useState<number>(462);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    startTime: number;
    dx: number;
    active: boolean;
    lockedAxis: "x" | "y" | null;
  }>({ startX: 0, startY: 0, startTime: 0, dx: 0, active: false, lockedAxis: null });
  const suppressClickRef = useRef(false);
  const wheelAccumRef = useRef(0);
  const wheelLockUntilRef = useRef(0);

  const stepBy = useCallback(
    (dir: number) => {
      if (count < 2) return;
      setActiveIndex((prev) => (prev + dir + count) % count);
    },
    [count]
  );

  useEffect(() => {
    const updateLayout = () => {
      setGeometry(getOrbitGeometry(window.innerWidth));
    };
    updateLayout();
    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
  }, []);

  useEffect(() => {
    const measureHeight = () => {
      let maxH = 0;
      for (const el of slideRefs.current) {
        if (!el) continue;
        const inner = el.firstElementChild as HTMLElement | null;
        const h = inner ? inner.scrollHeight : el.offsetHeight;
        if (h > maxH) maxH = h;
      }
      if (maxH > 0) {
        const uniform = Math.max(410, maxH);
        setCardHeight(uniform);
        setOrbitHeight(uniform + 36);
      }
    };
    measureHeight();
    const raf = window.requestAnimationFrame(measureHeight);
    window.addEventListener("resize", measureHeight);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", measureHeight);
    };
  }, [geometry.card, count]);

  // Horizontal trackpad / Shift+mousewheel scrolling (preserves normal vertical page scroll)
  useEffect(() => {
    const el = stageRef.current;
    if (!el || count < 2) return;

    const handleWheel = (e: WheelEvent) => {
      const horizDelta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY)
          ? e.deltaX
          : e.shiftKey && e.deltaY !== 0
            ? e.deltaY
            : 0;

      if (horizDelta === 0) return;
      e.preventDefault();

      const now = performance.now();
      if (now < wheelLockUntilRef.current) return;

      wheelAccumRef.current += horizDelta;
      if (Math.abs(wheelAccumRef.current) >= 32) {
        stepBy(wheelAccumRef.current > 0 ? 1 : -1);
        wheelAccumRef.current = 0;
        wheelLockUntilRef.current = now + 280;
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [count, stepBy]);

  if (!popCfg.enabled || count === 0) return null;

  const safeActive = activeIndex % count;

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as HTMLElement).closest(".store-product-wishlist, .store-product-add, .store-product-stepper")) {
      return;
    }
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      dx: 0,
      active: true,
      lockedAxis: null,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.lockedAxis && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      d.lockedAxis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (d.lockedAxis === "x") {
        setIsDragging(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if pointer capture is unavailable on this touch browser
        }
      }
    }
    if (d.lockedAxis === "x") {
      d.dx = dx;
      const limit = geometry.card * 1.15;
      setDragOffset(Math.max(-limit, Math.min(limit, dx)));
    }
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;
    const dx = d.dx;
    const elapsed = Math.max(1, performance.now() - d.startTime);
    const velocity = Math.abs(dx) / elapsed;
    const wasHorizontal = d.lockedAxis === "x";
    d.active = false;
    d.lockedAxis = null;
    d.dx = 0;
    setIsDragging(false);
    setDragOffset(0);

    if (wasHorizontal) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if pointer capture was already released
      }
    }

    if (wasHorizontal && (Math.abs(dx) > 28 || (velocity > 0.35 && Math.abs(dx) > 16))) {
      const steps = Math.max(
        1,
        Math.min(3, Math.round(Math.abs(dx) / (geometry.card * 0.55)))
      );
      suppressClickRef.current = true;
      stepBy(dx < 0 ? steps : -steps);
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 140);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepBy(1);
    }
  };

  return (
    <section
      className="bestsellers-section"
      id="bestsellers"
      aria-labelledby="bestsellers-heading"
    >
      <div className="store-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-2 text-left">
            <p className="zh-eyebrow zh-eyebrow--warm">{popCfg.eyebrow}</p>
            <div className="flex items-start gap-2">
              <h2 id="bestsellers-heading" className="zh-retro">
                {popCfg.title}.
              </h2>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="w-5 h-5 sm:w-6 sm:h-6 mt-1 text-[#4f1891] shrink-0 -rotate-[13deg] bestsellers-heart"
                fill="currentColor"
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
            <p className="text-[15.5px] sm:text-[17px] text-[#3d3833] max-w-xl leading-[1.5]">
              {popCfg.subtitle}
            </p>
          </div>

          <div className="hidden sm:block sm:self-end shrink-0">
            <Link href={popCfg.viewAllUrl} className="zh-btn">
              <span>Shop all products</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>

      {/* Full-bleed Zoff Orbit Spotlight Carousel (swipe, drag, or horizontal scroll) */}
      <div
        ref={stageRef}
        className={`orbit-stage${isDragging ? " is-dragging" : ""}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={handlePointerUp}
      >
        <div
          className="product-rail is-orbit"
          role="region"
          aria-roledescription="carousel"
          aria-label="Popular Farminix products. Swipe, drag, or scroll horizontally to browse."
          tabIndex={0}
          onKeyDown={handleKeyDown}
          style={
            {
              "--orbit-w": `${geometry.card}px`,
              "--orbit-h": `${orbitHeight}px`,
              "--orbit-card-h": `${cardHeight}px`,
            } as CSSProperties
          }
        >
          {orderedProducts.map((product, i) => {
            let d = i - safeActive;
            if (d > count / 2) d -= count;
            if (d < -count / 2) d += count;
            const ad = Math.abs(d);
            const scale = ad === 0 ? 1 : Math.max(0.76, 1 - ad * 0.12);
            const baseX =
              Math.sign(d) *
              (ad === 0
                ? 0
                : geometry.card * (0.5 + scale / 2) +
                  geometry.gap +
                  (ad - 1) * (geometry.card * scale + geometry.gap));
            const x = baseX + dragOffset * (ad === 0 ? 0.95 : 0.72);
            const opacity = ad <= 1 ? 1 : ad === 2 ? 0.86 : 0;
            const isActive = ad === 0;

            return (
              <div
                key={product.id}
                ref={(el) => {
                  slideRefs.current[i] = el;
                }}
                className={`orbit-slide${isActive ? " is-active" : ""}`}
                aria-hidden={!isActive}
                style={{
                  transform: `translate3d(${x.toFixed(1)}px, 0, 0) scale(${scale})`,
                  opacity,
                  zIndex: 20 - ad,
                  pointerEvents: ad > 2 ? "none" : "auto",
                }}
                onClickCapture={(e) => {
                  if (suppressClickRef.current) {
                    e.preventDefault();
                    e.stopPropagation();
                    return;
                  }
                  if (!isActive) {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveIndex(i);
                  }
                }}
              >
                <ProductCard product={product} />
              </div>
            );
          })}
        </div>
      </div>

      <div className="store-container sm:hidden">
        <div className="mt-4 flex justify-center">
          <Link href={popCfg.viewAllUrl} className="zh-btn w-full">
            <span>Shop all products</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
