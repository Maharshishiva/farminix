"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CATEGORIES, CATEGORY_SECTION_CONFIG } from "@/lib/farminix/data";
import { getCategoryWheelImage } from "@/lib/farminix/utils";

const SHELF_ACCENTS = [
  { bottomBg: "#ede9fe", borderHex: "#4f1891" },
  { bottomBg: "#dcfce7", borderHex: "#138a44" },
  { bottomBg: "#fef08a", borderHex: "#b45309" },
  { bottomBg: "#ffe4e6", borderHex: "#be123c" },
  { bottomBg: "#dcecff", borderHex: "#1d4ed8" },
  { bottomBg: "#fde68a", borderHex: "#b45309" },
];

export function CategoryWheel() {
  const router = useRouter();
  const railRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startScrollLeft: 0,
  });

  const shelfCategories = CATEGORIES.filter((c) => c.enabled).map((cat) => ({
    id: cat.id,
    name: cat.name,
    image: getCategoryWheelImage(cat.id, cat.image),
    items: cat.items || [],
  }));

  if (!CATEGORY_SECTION_CONFIG.enabled || shelfCategories.length === 0) {
    return null;
  }

  return (
    <section
      className="bg-[#faf5eb] store-section"
      aria-labelledby="category-section-title"
    >
      <div className="store-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <span className="store-eyebrow mb-3">
              GOOD THINGS FOR YOUR KITCHEN
            </span>
            <h2
              id="category-section-title"
              className="zoff-heading-warm text-3xl sm:text-5xl lg:text-6xl"
            >
              {CATEGORY_SECTION_CONFIG.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#5a4f45] max-w-xl font-medium">
              {CATEGORY_SECTION_CONFIG.subtitle}
            </p>
          </div>

          <button
            type="button"
            className="store-text-link self-start md:self-auto cursor-pointer"
            onClick={() => router.push(CATEGORY_SECTION_CONFIG.seeAllUrl)}
          >
            <span>{CATEGORY_SECTION_CONFIG.seeAllText}</span>
            <ArrowUpRight size={15} />
          </button>
        </div>

        <div
          ref={railRef}
          onPointerDown={(e) => {
            if (e.pointerType !== "mouse" || e.button !== 0 || !railRef.current) {
              return;
            }
            dragRef.current = {
              active: true,
              moved: false,
              startX: e.clientX,
              startScrollLeft: railRef.current.scrollLeft,
            };
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.active || !railRef.current) return;
            const dx = e.clientX - dragRef.current.startX;
            if (Math.abs(dx) > 6) {
              dragRef.current.moved = true;
            }
            railRef.current.scrollLeft = dragRef.current.startScrollLeft - dx;
          }}
          onPointerUp={() => {
            dragRef.current.active = false;
          }}
          onPointerCancel={() => {
            dragRef.current.active = false;
          }}
          onPointerLeave={() => {
            dragRef.current.active = false;
          }}
          onClickCapture={(e) => {
            if (dragRef.current.moved) {
              e.preventDefault();
              e.stopPropagation();
              dragRef.current.moved = false;
            }
          }}
          className="zoff-cat-rail cursor-grab active:cursor-grabbing"
          role="region"
          aria-label="Product categories horizontal list"
        >
          {shelfCategories.map((cat, idx) => {
            const accent = SHELF_ACCENTS[idx % SHELF_ACCENTS.length];

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  router.push(
                    `/products?category=${encodeURIComponent(cat.name)}`
                  )
                }
                className="zoff-cat-card shrink-0 w-[112px] sm:w-[240px] lg:w-[252px] snap-start cursor-pointer group"
                style={{
                  borderBottomWidth: "4px",
                  borderBottomColor: accent.borderHex,
                }}
                aria-label={`Explore ${cat.name}`}
              >
                <div className="relative aspect-square sm:aspect-[4/3.6] w-full bg-[#f3ece0] overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    draggable={false}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div
                  className="px-2 py-2 sm:p-3.5 flex-1 flex flex-col justify-between gap-0.5 sm:gap-2 w-full"
                  style={{ backgroundColor: accent.bottomBg }}
                >
                  <div className="flex items-center justify-center sm:justify-between gap-1 sm:gap-2">
                    <strong className="zoff-font-display text-xs sm:text-base font-extrabold text-[#111111] truncate">
                      {cat.name}
                    </strong>
                    <ArrowRight
                      size={15}
                      className="hidden sm:inline text-[#111111] shrink-0 transition-transform group-hover:translate-x-0.5"
                    />
                  </div>
                  <p className="hidden sm:line-clamp-1 text-[11px] font-medium text-[#2c241e]/80">
                    {cat.items.slice(0, 2).join(" · ") || "Kitchen staples"}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
