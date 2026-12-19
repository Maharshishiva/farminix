"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Heart, Minus, Plus } from "lucide-react";
import type { Product } from "@/types/farminix";
import {
  getCategoryFallbackImage,
  slugifyProduct,
} from "@/lib/farminix/utils";
import { FallbackImage } from "./FallbackImage";
import { useStore } from "./StoreContext";

export function ProductCard({
  product,
  nameNode,
}: {
  product: Product;
  nameNode?: ReactNode;
}) {
  const router = useRouter();
  const {
    cart,
    addToCart,
    updateQuantity,
    wishlist,
    toggleWishlist,
    setIsCartOpen,
  } = useStore();

  const qtyInCart = cart
    .filter((item) => item.product.id === product.id)
    .reduce((sum, item) => sum + item.quantity, 0);
  const isWishlisted = wishlist.includes(product.id);
  const hasDiscount = product.oldPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;
  const available = product.inStock && product.stockCount > 0;
  const goToDetail = () =>
    router.push(`/product/${slugifyProduct(product.name)}`);

  const categorySlug = product.category.toLowerCase().replace(/[^a-z]+/g, "-");
  const reviewCount = product.reviewsList?.filter(
    (r) => r.enabled !== false
  ).length;
  const avgRating =
    reviewCount > 0
      ? (
          product.reviewsList
            .filter((r) => r.enabled !== false)
            .reduce((sum, r) => sum + r.rating, 0) / reviewCount
        ).toFixed(1)
      : "";
  const isPackCutout = product.id === "r1";

  return (
    <article className="store-product-card">
      <div className="store-product-visual">
        {discountPct > 0 ? (
          <span className="store-product-discount">{discountPct}% off</span>
        ) : product.catalogOnly ? (
          <span className="store-product-discount is-upcoming">Upcoming</span>
        ) : null}
        <button
          type="button"
          className="store-product-wishlist"
          aria-label={`${isWishlisted ? "Remove" : "Save"} ${product.name} ${
            isWishlisted ? "from" : "to"
          } wishlist`}
          aria-pressed={isWishlisted}
          onClick={() => toggleWishlist(product.id)}
        >
          <Heart size={14} fill={isWishlisted ? "currentColor" : "none"} />
        </button>

        <button
          type="button"
          className="store-product-image-button"
          onClick={goToDetail}
          aria-label={`View ${product.name}`}
        >
          {product.image ? (
            <FallbackImage
              src={product.image}
              fallbackSrc={getCategoryFallbackImage(product.category)}
              alt={product.name}
              width={800}
              height={800}
              loading="lazy"
              className={isPackCutout ? "is-cutout" : undefined}
            />
          ) : (
            <span
              className={`store-product-placeholder ${categorySlug}`}
              aria-hidden="true"
            >
              <i>{product.name.slice(0, 1)}</i>
              <b>{product.category}</b>
            </span>
          )}
        </button>
      </div>

      <div className="store-product-content">
        <h3>
          <button type="button" onClick={goToDetail}>
            <span className="store-product-title-text line-clamp-2">
              {nameNode || product.name}
            </span>
          </button>
        </h3>

        <p className="store-product-meta">
          <span>{product.weight || product.category}</span>
          {reviewCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span
                className="zk-stars"
                aria-label={`Rated ${avgRating} out of 5 from ${reviewCount} reviews`}
              >
                <b aria-hidden="true">★</b> {avgRating} ({reviewCount})
              </span>
            </>
          )}
        </p>

        {hasDiscount && (
          <p className="store-product-savings">
            Save ₹{(product.oldPrice - product.price).toLocaleString("en-IN")}
          </p>
        )}

        <div className="store-product-footer">
          {product.price > 0 ? (
            <div className="store-product-prices">
              <strong>₹{product.price.toLocaleString("en-IN")}</strong>
              {hasDiscount && (
                <del>₹{product.oldPrice.toLocaleString("en-IN")}</del>
              )}
            </div>
          ) : (
            <span className="store-product-catalog-tag">
              Upcoming
            </span>
          )}

          <div className="store-product-action">
            {available ? (
              qtyInCart === 0 ? (
                <button
                  type="button"
                  className="store-button store-product-add"
                  onClick={() => {
                    addToCart(product);
                    setIsCartOpen(true);
                  }}
                >
                  <span>Add</span>
                  <Plus size={14} />
                </button>
              ) : (
                <div
                  className="store-product-stepper"
                  aria-label={`Quantity for ${product.name}`}
                >
                  <button
                    type="button"
                    aria-label={`Decrease ${product.name} quantity`}
                    onClick={() => updateQuantity(product.id, -1)}
                  >
                    <Minus size={14} />
                  </button>
                  <span aria-live="polite">{qtyInCart}</span>
                  <button
                    type="button"
                    aria-label={`Increase ${product.name} quantity`}
                    disabled={qtyInCart >= product.stockCount}
                    onClick={() => updateQuantity(product.id, 1)}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              )
            ) : product.catalogOnly ? (
              <button
                type="button"
                className="store-product-view-btn"
                onClick={goToDetail}
              >
                View details
              </button>
            ) : (
              <button
                type="button"
                className="store-button store-product-add"
                disabled
              >
                Out of stock
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
