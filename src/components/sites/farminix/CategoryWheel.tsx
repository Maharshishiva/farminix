"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import {
  CATEGORIES,
  CATEGORY_SECTION_CONFIG,
  PRODUCTS,
} from "@/lib/farminix/data";
import { getCategoryWheelImage } from "@/lib/farminix/utils";

export function CategoryWheel() {
  const router = useRouter();
  const categories = CATEGORIES.filter((c) => c.enabled);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const dragStartX = useRef<number | null>(null);
  const draggedRef = useRef(false);
  const lastInteractionRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 700px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || categories.length < 2) return;
    const timer = window.setInterval(() => {
      if (Date.now() - lastInteractionRef.current > 1700) {
        setActiveIndex((prev) => (prev + 1) % categories.length);
      }
    }, 4400);
    return () => window.clearInterval(timer);
  }, [paused, categories.length]);

  if (!CATEGORY_SECTION_CONFIG.enabled || categories.length === 0) {
    return null;
  }

  const stepCategory = (delta: number) => {
    lastInteractionRef.current = Date.now();
    setActiveIndex(
      (prev) => (prev + delta + categories.length) % categories.length
    );
  };

  const finishDrag = (endX: number) => {
    if (dragStartX.current === null) return;
    const diff = endX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(diff) > 42) {
      draggedRef.current = true;
      const threshold = isMobile ? 135 : 195;
      const steps = Math.max(
        1,
        Math.min(categories.length - 1, Math.round(Math.abs(diff) / threshold))
      );
      stepCategory((diff < 0 ? 1 : -1) * steps);
      window.setTimeout(() => {
        draggedRef.current = false;
      }, 80);
    }
  };

  const activeCategory = categories[activeIndex];
  const matchingProductCount = activeCategory
    ? PRODUCTS.filter(
        (p) =>
          `${p.category} ${p.name}`
            .toLowerCase()
            .includes(activeCategory.name.toLowerCase().replace(/&/g, " ")) ||
          p.category
            .toLowerCase()
            .includes(activeCategory.id.replace(/-/g, " "))
      ).length
    : 0;

  return (
    <section
      className="store-category-section category-wheel-section"
      aria-labelledby="category-section-title"
    >
      <div className="category-showcase-wrap">
        <div className="category-showcase-heading">
          <div>
            <span className="category-showcase-kicker">
              <Sparkles size={14} /> GOOD THINGS FOR YOUR KITCHEN
            </span>
            <h2 id="category-section-title">{CATEGORY_SECTION_CONFIG.title}</h2>
            <p>{CATEGORY_SECTION_CONFIG.subtitle}</p>
          </div>
          <button
            type="button"
            className="category-showcase-link"
            onClick={() => router.push(CATEGORY_SECTION_CONFIG.seeAllUrl)}
          >
            {CATEGORY_SECTION_CONFIG.seeAllText} <ArrowUpRight size={18} />
          </button>
        </div>

        <div
          className="category-wheel"
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onPointerDown={(e) => {
            if (e.isPrimary && e.button === 0) {
              dragStartX.current = e.clientX;
              draggedRef.current = false;
            }
          }}
          onPointerUp={(e) => finishDrag(e.clientX)}
          onPointerCancel={() => {
            dragStartX.current = null;
          }}
          onWheel={(e) => {
            if (Math.abs(e.deltaX) + Math.abs(e.deltaY) > 16) {
              stepCategory(e.deltaX + e.deltaY > 0 ? 1 : -1);
            }
          }}
        >
          <div className="category-wheel-halo" aria-hidden="true" />
          <div className="category-wheel-track" aria-hidden="true" />

          {categories.map((cat, idx) => {
            const total = categories.length;
            const rawDiff = (idx - activeIndex + total) % total;
            const offset = rawDiff > total / 2 ? rawDiff - total : rawDiff;
            const dist = Math.abs(offset);
            const tx = offset * (isMobile ? 210 : 330);
            const ty = dist * (isMobile ? 12 : 20);
            const scale = Math.max(
              isMobile ? 0.58 : 0.62,
              1 - dist * (isMobile ? 0.17 : 0.14)
            );
            const imgSrc = getCategoryWheelImage(cat.id, cat.image);
            const isActive = idx === activeIndex;

            return (
              <button
                key={cat.id}
                type="button"
                className={`category-wheel-card ${isActive ? "is-active" : ""}`}
                style={{
                  transform: `translate(-50%, -50%) translate(${tx}px, ${ty}px) scale(${scale})`,
                  zIndex: 30 - dist,
                  opacity: isActive ? 1 : Math.max(0.34, 0.78 - dist * 0.16),
                }}
                onClick={(e) => {
                  if (draggedRef.current) {
                    e.preventDefault();
                    return;
                  }
                  router.push(
                    `/products?category=${encodeURIComponent(cat.name)}`
                  );
                }}
                onFocus={() => setPaused(true)}
                aria-label={`Explore ${cat.name}`}
              >
                <span className="category-wheel-image-wrap">
                  <img src={imgSrc} alt={cat.name} loading="lazy" />
                  <span className="category-wheel-image-glow" />
                </span>
                <span className="category-wheel-card-copy">
                  <span className="category-wheel-eyebrow">
                    FARMINIX COLLECTION
                  </span>
                  <strong>{cat.name}</strong>
                  <span className="category-wheel-items">
                    {cat.items?.slice(0, 3).join(" · ") ||
                      "Good things for your kitchen"}
                  </span>
                </span>
              </button>
            );
          })}

          <button
            className="category-wheel-arrow previous"
            type="button"
            aria-label="Previous category"
            onClick={() => {
              if (!draggedRef.current) stepCategory(-1);
            }}
          >
            <ChevronLeft />
          </button>

          <button
            className="category-wheel-arrow next"
            type="button"
            aria-label="Next category"
            onClick={() => {
              if (!draggedRef.current) stepCategory(1);
            }}
          >
            <ChevronRight />
          </button>

          {activeCategory && (
            <div key={activeCategory.id} className="category-wheel-detail">
              <span>SELECTED FOR YOU</span>
              <h3>{activeCategory.name}</h3>
              <p>
                {activeCategory.items?.slice(0, 4).join(" · ") ||
                  "Discover everyday essentials and pantry favourites."}
              </p>
              <button
                type="button"
                onClick={(e) => {
                  if (draggedRef.current) {
                    e.preventDefault();
                    return;
                  }
                  router.push(
                    `/products?category=${encodeURIComponent(activeCategory.name)}`
                  );
                }}
              >
                Explore {activeCategory.name} <ArrowUpRight size={16} />
              </button>
              {matchingProductCount > 0 && (
                <small>{matchingProductCount} products to discover</small>
              )}
            </div>
          )}
        </div>

        <div
          className="category-wheel-pagination"
          aria-label="Choose a category"
        >
          {categories.map((cat, idx) => (
            <button
              key={cat.id}
              type="button"
              aria-label={`Select ${cat.name}`}
              aria-current={idx === activeIndex ? "true" : undefined}
              onClick={() => {
                lastInteractionRef.current = Date.now();
                setActiveIndex(idx);
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
