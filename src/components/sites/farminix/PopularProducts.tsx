"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ProductCard } from "./ProductCard";
import { useStore } from "./StoreContext";

export function PopularProducts() {
  const { allProducts, siteConfig } = useStore();
  const popCfg = siteConfig.popularProducts;
  const railRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  if (!popCfg.enabled) return null;

  const primaryFeatured = popCfg.featuredProductIds
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p && p.enabled));

  const extraPantry = allProducts.filter(
    (p) => p.enabled && !popCfg.featuredProductIds.includes(p.id)
  );

  // Put products with real photography first so the opening rail looks vibrant
  const orderedProducts = [
    ...primaryFeatured,
    ...extraPantry.filter((p) => p.image),
    ...extraPantry.filter((p) => !p.image),
  ];

  const scrollRail = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(260, el.clientWidth * 0.72);
    el.scrollBy({ left: dir * step, behavior: "smooth" });
    setActiveIndex((prev) =>
      Math.max(0, Math.min(orderedProducts.length - 1, prev + dir))
    );
  };

  return (
    <section
      className="bestsellers-section"
      id="bestsellers"
      aria-labelledby="bestsellers-heading"
    >
      <div className="store-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="zh-eyebrow zh-eyebrow--warm mb-3">
              {popCfg.eyebrow}
            </p>
            <h2 id="bestsellers-heading" className="zh-retro">
              {popCfg.title}.
            </h2>
            <p className="mt-3 text-[17px] text-[#3d3833] max-w-xl leading-[1.5]">
              {popCfg.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <span className="zoff-font-mono text-xs tracking-[0.12em] text-[#4a4640]">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(orderedProducts.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => scrollRail(-1)}
              className="zh-icon-btn"
              aria-label="Previous products"
            >
              <ArrowLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => scrollRail(1)}
              className="zh-icon-btn"
              aria-label="Next products"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {/* Exact Zoff horizontal product rail */}
        <div
          ref={railRef}
          onScroll={() => {
            const el = railRef.current;
            if (!el) return;
            const first = el.firstElementChild as HTMLElement | null;
            const cardStep = first ? first.offsetWidth + 12 : 184;
            const idx = Math.min(
              orderedProducts.length - 1,
              Math.max(0, Math.round(el.scrollLeft / cardStep))
            );
            setActiveIndex(idx);
          }}
          className="product-rail zoff-hide-scrollbar"
          role="region"
          aria-label="Popular Farminix products"
        >
          {orderedProducts.map((product) => (
            <div
              key={product.id}
              className="w-[172px] sm:w-[200px] lg:w-[222px] shrink-0 snap-start flex flex-col"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <Link href={popCfg.viewAllUrl} className="zh-btn">
            <span>Shop all products</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
