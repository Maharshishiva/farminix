"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCategoryWheelImage } from "@/lib/farminix/utils";
import { useStore } from "./StoreContext";

/* Exact Zoff .range-card pastel rainbow aligned to Farminix studio pack backdrops */
const RANGE_COLORS = [
  { cardBg: "#d6edff", edge: "#233f8f" },
  { cardBg: "#e4d5ff", edge: "#4f1891" },
  { cardBg: "#d2f5df", edge: "#138a44" },
  { cardBg: "#dcd0fa", edge: "#4f1891" },
  { cardBg: "#c9f4e4", edge: "#124227" },
  { cardBg: "#ffd0cf", edge: "#853932" },
];

export function CategoryWheel() {
  const { allCategories, siteConfig } = useStore();
  const sectionCfg = siteConfig.categorySection;
  const shelfCategories = allCategories
    .filter((c) => c.enabled)
    .map((cat) => ({
      id: cat.id,
      name: cat.name,
      image: getCategoryWheelImage(cat.id, cat.image),
      items: cat.items || [],
    }));

  if (!sectionCfg.enabled || shelfCategories.length === 0) {
    return null;
  }

  return (
    <section
      className="categories-section"
      id="categories"
      aria-labelledby="category-section-title"
    >
      <div className="store-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="zh-eyebrow zh-eyebrow--warm mb-3">
              Browse the pantry
            </p>
            <h2
              id="category-section-title"
              className="zh-retro"
            >
              Find your <em>staple.</em>
            </h2>
            <p className="mt-3 text-[17px] text-[#3d3833] max-w-xl leading-[1.5]">
              {sectionCfg.subtitle}
            </p>
          </div>

          <Link
            href={sectionCfg.seeAllUrl}
            className="zh-textlink self-start md:self-auto"
          >
            <span>{sectionCfg.seeAllText}</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* Exact Zoff 2x3 pastel range grid */}
        <div className="range-grid">
          {shelfCategories.map((cat, idx) => {
            const palette = RANGE_COLORS[idx % RANGE_COLORS.length];
            const style = {
              "--card-bg": palette.cardBg,
              "--edge": palette.edge,
            } as CSSProperties;

            return (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.name)}`}
                className="range-card group"
                style={style}
                aria-label={`Explore ${cat.name}`}
              >
                <div className="range-card__media">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    draggable={false}
                  />
                </div>
                <div className="range-label">
                  <div>
                    <span className="block">{cat.name}</span>
                    <span className="hidden sm:block text-[12px] font-medium opacity-75 mt-0.5 truncate">
                      {cat.items.slice(0, 2).join(" · ") || "Everyday staples"}
                    </span>
                  </div>
                  <ArrowRight
                    size={18}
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
