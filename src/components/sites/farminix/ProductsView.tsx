"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, Search, ShoppingBag } from "lucide-react";
import {
  PRODUCTS,
  SUBCATEGORY_FILTERS,
  SUBCATEGORY_KEYWORDS,
} from "@/lib/farminix/data";
import { normalizeFilterKey } from "@/lib/farminix/utils";
import { PageHero } from "./PageHero";
import { PriceFilter } from "./PriceFilter";
import { ProductCard } from "./ProductCard";

export function ProductsView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const searchQuery = searchParams.get("search") || "";
  const selectedCategory = searchParams.get("category") || "";
  const filterParam = searchParams.get("filter") || "";

  const [subState, setSubState] = useState<{
    category: string;
    value: string;
  }>({ category: "", value: "" });

  const selectedSubcategory =
    subState.category === selectedCategory ? subState.value : "";

  const minPrice = useMemo(
    () => (PRODUCTS.length ? Math.min(...PRODUCTS.map((p) => p.price)) : 0),
    []
  );
  const maxPrice = useMemo(() => {
    const raw = PRODUCTS.length
      ? Math.max(...PRODUCTS.map((p) => p.price))
      : 0;
    return Math.max(raw, minPrice + 1);
  }, [minPrice]);

  const [priceRange, setPriceRange] = useState({
    min: minPrice,
    max: maxPrice,
  });

  const categoriesList = useMemo(
    () => [...new Set(PRODUCTS.map((p) => p.category))],
    []
  );

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      if (!product.enabled) return false;
      if (
        selectedCategory &&
        normalizeFilterKey(selectedCategory) !==
          normalizeFilterKey(product.category)
      ) {
        return false;
      }
      if (selectedSubcategory) {
        const keywords = SUBCATEGORY_KEYWORDS[selectedSubcategory] || [
          selectedSubcategory.toLowerCase(),
        ];
        const hay = normalizeFilterKey(
          `${product.name} ${product.description || ""}`
        );
        if (!keywords.some((k) => hay.includes(normalizeFilterKey(k)))) {
          return false;
        }
      }
      if (product.price < priceRange.min || product.price > priceRange.max) {
        return false;
      }
      if (searchQuery) {
        const q = normalizeFilterKey(searchQuery);
        const matchesSearch = [
          product.name,
          product.brand,
          product.category,
          product.description,
        ].some((field) => normalizeFilterKey(field || "").includes(q));
        if (!matchesSearch) return false;
      }
      return true;
    });
  }, [searchQuery, selectedCategory, selectedSubcategory, priceRange]);

  const subcategories = selectedCategory
    ? SUBCATEGORY_FILTERS[selectedCategory] || []
    : [];

  const pageTitle = searchQuery
    ? `Results for “${searchQuery}”`
    : selectedCategory ||
      (filterParam === "popular" ? "Family favourites." : "Browse Products");

  const highlightMatch = (name: string) => {
    if (!searchQuery) return name;
    const idx = name.toLowerCase().indexOf(searchQuery.toLowerCase());
    if (idx < 0) return name;
    return (
      <>
        {name.slice(0, idx)}
        <mark>{name.slice(idx, idx + searchQuery.length)}</mark>
        {name.slice(idx + searchQuery.length)}
      </>
    );
  };

  const resetAll = () => {
    setSubState({ category: "", value: "" });
    setPriceRange({ min: minPrice, max: maxPrice });
    router.push("/products");
  };

  return (
    <div className="store-catalog-page">
      <PageHero
        eyebrow="Our collection"
        title={pageTitle}
        description="Thoughtfully sourced pantry staples and everyday favourites. Find something wholesome for your family’s table."
      >
        <form
          key={searchQuery}
          className="store-search"
          onSubmit={(e) => {
            e.preventDefault();
            const q = String(
              new FormData(e.currentTarget).get("search") || ""
            ).trim();
            router.push(
              q ? `/products?search=${encodeURIComponent(q)}` : "/products"
            );
          }}
        >
          <Search size={19} />
          <label className="sr-only" htmlFor="catalog-search">
            Search products
          </label>
          <input
            id="catalog-search"
            name="search"
            defaultValue={searchQuery}
            placeholder="Search rice, grains and more…"
          />
          <button type="submit">Search</button>
        </form>
      </PageHero>

      <div className="store-container store-section">
        <div className="catalog-filter-panel">
          <div className="catalog-filter-heading">
            <span>
              <Filter size={17} /> Shop by category
            </span>
            <span>
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "product" : "products"}
            </span>
          </div>

          <div
            className="catalog-category-pills"
            role="group"
            aria-label="Filter by category"
          >
            <button
              type="button"
              className={selectedCategory ? "" : "is-active"}
              onClick={() => {
                setSubState({ category: "", value: "" });
                router.push(
                  searchQuery
                    ? `/products?search=${encodeURIComponent(searchQuery)}`
                    : "/products"
                );
              }}
            >
              Everything <small>{PRODUCTS.length}</small>
            </button>

            {categoriesList.map((cat) => (
              <button
                key={cat}
                type="button"
                className={selectedCategory === cat ? "is-active" : ""}
                onClick={() => {
                  setSubState({ category: cat, value: "" });
                  router.push(
                    `/products?category=${encodeURIComponent(cat)}${
                      searchQuery
                        ? `&search=${encodeURIComponent(searchQuery)}`
                        : ""
                    }`
                  );
                }}
              >
                {cat}{" "}
                <small>
                  {
                    PRODUCTS.filter((p) => p.category === cat && p.enabled)
                      .length
                  }
                </small>
              </button>
            ))}
          </div>

          {subcategories.length > 0 && (
            <div
              className="catalog-subcategory-pills"
              role="group"
              aria-label={`${selectedCategory} subcategories`}
            >
              <span>Explore</span>
              {subcategories.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  className={selectedSubcategory === sub ? "is-active" : ""}
                  onClick={() =>
                    setSubState((prev) => ({
                      category: selectedCategory,
                      value: prev.value === sub ? "" : sub,
                    }))
                  }
                >
                  {sub}
                </button>
              ))}
            </div>
          )}

          <div className="catalog-price-filter">
            <PriceFilter
              absoluteMin={minPrice}
              absoluteMax={maxPrice}
              value={priceRange}
              onChange={setPriceRange}
              variant="sidebar"
            />
          </div>
        </div>

        {(searchQuery || selectedCategory || selectedSubcategory) && (
          <button
            type="button"
            className="store-clear-filter"
            onClick={resetAll}
          >
            Clear filters and view the full collection
          </button>
        )}

        {filteredProducts.length > 0 ? (
          <div className="store-product-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                nameNode={highlightMatch(product.name)}
              />
            ))}
          </div>
        ) : (
          <div className="store-empty-state">
            <ShoppingBag size={36} />
            <h2>No products found</h2>
            <p>
              Try another search or adjust the category and price filters.
            </p>
            <button type="button" className="store-button" onClick={resetAll}>
              Browse all products
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
