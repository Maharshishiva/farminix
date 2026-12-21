"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useInView } from "@/hooks/useInView";
import { getCategoryWheelImage } from "@/lib/farminix/utils";
import { FallbackImage } from "./FallbackImage";
import { useStore } from "./StoreContext";

/* Exact Zoff 6-card pastel rainbow aligned to Farminix studio pack backdrops */
const RANGE_COLORS = [
  { cardBg: "#d6edff", edge: "#1e40af" },
  { cardBg: "#ffe8b6", edge: "#925204" },
  { cardBg: "#e4d5ff", edge: "#4f1891" },
  { cardBg: "#d2f5df", edge: "#136f3a" },
  { cardBg: "#ffd6dc", edge: "#991b1b" },
  { cardBg: "#fef3b2", edge: "#785600" },
];

export function CategoryWheel() {
  const { allCategories, siteConfig } = useStore();
  const [sectionRef, isInView] = useInView<HTMLElement>({ threshold: 0.15 });
  const sectionCfg = siteConfig.categorySection;
  const shelfCategories = allCategories
    .filter((c) => c.enabled)
    .map((cat) => ({
      id: cat.id,
      name: cat.name,
      image: getCategoryWheelImage(cat.id, cat.image),
    }));

  if (!sectionCfg.enabled || shelfCategories.length === 0) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      className={`categories-section zh-reveal-section${isInView ? " is-in" : ""}`}
      id="categories"
      aria-labelledby="category-section-title"
    >
      <div className="store-container">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="zh-reveal-item">
            <h2 id="category-section-title" className="zh-retro">
              Find your <em>staple.</em>
            </h2>
            {sectionCfg.subtitle && (
              <p className="mt-1.5 text-[15px] text-[#3d3833] max-w-xl leading-[1.45]">
                {sectionCfg.subtitle}
              </p>
            )}
          </div>

          <Link href={sectionCfg.seeAllUrl} className="zh-textlink zh-reveal-item">
            <span>{sectionCfg.seeAllText}</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* Exact Zoff 6-column horizontal category strip */}
        <div className="range-grid">
          {shelfCategories.map((cat, idx) => {
            const palette = RANGE_COLORS[idx % RANGE_COLORS.length];
            const style = {
              "--card-bg": palette.cardBg,
              "--edge": palette.edge,
              "--reveal-delay": `${idx * 55}ms`,
            } as CSSProperties;

            return (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.name)}`}
                className="range-card zh-reveal-card group"
                style={style}
                aria-label={`Explore ${cat.name}`}
              >
                <div className="range-card__media">
                  <FallbackImage
                    src={cat.image}
                    alt={cat.name}
                    width={880}
                    height={880}
                    loading="lazy"
                    draggable={false}
                  />
                </div>
                <div className="range-label">
                  <span className="truncate">{cat.name}</span>
                  <ArrowRight
                    size={16}
                    className="shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
