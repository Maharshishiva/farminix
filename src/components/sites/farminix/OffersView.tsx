"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Filter, RotateCcw, Tag, Timer } from "lucide-react";
import { PageHero } from "./PageHero";
import { PriceFilter } from "./PriceFilter";
import { ProductCard } from "./ProductCard";
import { useStore } from "./StoreContext";

function OffersCountdown({ hours }: { hours: number }) {
  const safeHours = Number.isFinite(hours) && hours > 0 ? hours : 24;
  const [secondsLeft, setSecondsLeft] = useState(Math.round(safeHours * 3600));

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const timeFormatted = [
    Math.floor(secondsLeft / 3600),
    Math.floor((secondsLeft % 3600) / 60),
    secondsLeft % 60,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");

  return <time dateTime={`PT${secondsLeft}S`}>{timeFormatted}</time>;
}

export function OffersView() {
  const { allProducts, siteConfig } = useStore();
  const data = {
    heroBadge: siteConfig.offersPage.badge,
    heroTitle: siteConfig.offersPage.title,
    heroSubtitle: siteConfig.offersPage.subtitle,
    promoCode: siteConfig.offersPage.couponCode,
    countdownHours: siteConfig.offersPage.countdownHours,
  };
  const offerProducts = useMemo(
    () =>
      allProducts.filter(
        (p) =>
          p.enabled &&
          (p.discountPercentage > 0 || (p.oldPrice > 0 && p.oldPrice > p.price))
      ),
    [allProducts]
  );

  const absMin = useMemo(
    () =>
      offerProducts.length
        ? Math.min(...offerProducts.map((p) => p.price))
        : 0,
    [offerProducts]
  );
  const absMax = useMemo(
    () =>
      offerProducts.length
        ? Math.max(...offerProducts.map((p) => p.price))
        : 2400,
    [offerProducts]
  );

  const [minDiscount, setMinDiscount] = useState(0);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRangeOverride, setPriceRangeOverride] = useState<{
    min: number;
    max: number;
  } | null>(null);
  const [sortBy, setSortBy] = useState("discount");

  const priceRange = useMemo(
    () =>
      priceRangeOverride
        ? {
            min: Math.max(absMin, Math.min(absMax, priceRangeOverride.min)),
            max: Math.max(absMin, Math.min(absMax, priceRangeOverride.max)),
          }
        : { min: absMin, max: absMax },
    [absMax, absMin, priceRangeOverride]
  );

  const categories = useMemo(
    () => [...new Set(offerProducts.map((p) => p.category))],
    [offerProducts]
  );
  const brands = useMemo(
    () => [...new Set(offerProducts.map((p) => p.brand).filter(Boolean))],
    [offerProducts]
  );

  const toggleItem = (list: string[], item: string) =>
    list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

  const resetFilters = () => {
    setMinDiscount(0);
    setSelectedCategories([]);
    setSelectedBrands([]);
    setPriceRangeOverride(null);
  };

  const filtered = useMemo(() => {
    const list = offerProducts.filter((p) => {
      const pct =
        p.discountPercentage ||
        (p.oldPrice > p.price
          ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100)
          : 0);
      if (pct < minDiscount) return false;
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(p.category)
      ) {
        return false;
      }
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) {
        return false;
      }
      if (p.price < priceRange.min || p.price > priceRange.max) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price_asc") return a.price - b.price;
      if (sortBy === "price_desc") return b.price - a.price;
      if (sortBy === "popular") return (b.inStock ? 1 : 0) - (a.inStock ? 1 : 0);
      return b.discountPercentage - a.discountPercentage;
    });
  }, [
    offerProducts,
    minDiscount,
    selectedCategories,
    selectedBrands,
    priceRange,
    sortBy,
  ]);

  return (
    <div className="store-offers-page">
      <PageHero
        eyebrow={data.heroBadge}
        title={data.heroTitle}
        description={data.heroSubtitle}
      />

      <div className="store-container store-section">
        <section className="store-offers-campaign" aria-label="Current campaign">
          <div>
            <Tag size={22} />
            <span>
              <span>Campaign promo code</span>
              <strong>{data.promoCode}</strong>
              <small>Use at checkout</small>
            </span>
          </div>

          <div>
            <Timer size={21} />
            <span>
              <span>Campaign time remaining</span>
              <OffersCountdown
                key={data.countdownHours}
                hours={data.countdownHours}
              />
            </span>
          </div>
        </section>

        <div
          className="store-discount-chips"
          role="group"
          aria-label="Minimum discount"
        >
          {[0, 10, 20, 30, 40, 50].map((pct) => (
            <button
              key={pct}
              type="button"
              aria-pressed={minDiscount === pct}
              onClick={() => setMinDiscount(pct)}
            >
              {pct ? `${pct}% off & above` : "All offers"}
            </button>
          ))}
        </div>

        <div className="store-offers-layout">
          <details className="store-offer-filters" open>
            <summary>
              <Filter size={17} />
              Refine your collection
              <ChevronDown size={16} />
            </summary>

            <div>
              <button
                type="button"
                className="store-clear-filter"
                onClick={resetFilters}
              >
                <RotateCcw size={14} />
                Reset filters
              </button>

              {absMax > absMin ? (
                <PriceFilter
                  absoluteMin={absMin}
                  absoluteMax={absMax}
                  value={priceRange}
                  onChange={setPriceRangeOverride}
                />
              ) : (
                <p className="store-filter-price">
                  Price: ₹{absMin.toLocaleString("en-IN")}
                </p>
              )}

              <fieldset>
                <legend>Categories</legend>
                {categories.map((cat) => (
                  <label key={cat}>
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat)}
                      onChange={() =>
                        setSelectedCategories((prev) => toggleItem(prev, cat))
                      }
                    />
                    {cat}
                  </label>
                ))}
              </fieldset>

              {brands.length > 0 && (
                <fieldset>
                  <legend>Brands</legend>
                  {brands.map((brand) => (
                    <label key={brand}>
                      <input
                        type="checkbox"
                        checked={selectedBrands.includes(brand)}
                        onChange={() =>
                          setSelectedBrands((prev) => toggleItem(prev, brand))
                        }
                      />
                      {brand}
                    </label>
                  ))}
                </fieldset>
              )}
            </div>
          </details>

          <div>
            <div className="store-results-toolbar">
              <p>
                {filtered.length} {filtered.length === 1 ? "offer" : "offers"}{" "}
                to explore
              </p>
              <label>
                Sort by
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="discount">Biggest savings</option>
                  <option value="price_asc">Price: low to high</option>
                  <option value="price_desc">Price: high to low</option>
                  <option value="popular">Availability</option>
                </select>
              </label>
            </div>

            {filtered.length > 0 ? (
              <div className="store-product-grid">
                {filtered.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="store-empty-state">
                <Tag size={32} />
                <h2>No matching offers</h2>
                <p>Try a different filter to see more of the collection.</p>
                <button
                  type="button"
                  className="store-button"
                  onClick={resetFilters}
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
