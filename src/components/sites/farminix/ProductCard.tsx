"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import type { Product } from "@/types/farminix";
import {
  getCategoryFallbackImage,
  slugifyProduct,
} from "@/lib/farminix/utils";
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

  return (
    <article className="store-product-card">
      <div className="store-product-visual">
        {discountPct > 0 && (
          <span className="store-product-discount">Save {discountPct}%</span>
        )}
        <button
          type="button"
          className="store-product-wishlist"
          aria-label={`${isWishlisted ? "Remove" : "Save"} ${product.name} ${
            isWishlisted ? "from" : "to"
          } wishlist`}
          aria-pressed={isWishlisted}
          onClick={() => toggleWishlist(product.id)}
        >
          <Heart size={19} fill={isWishlisted ? "currentColor" : "none"} />
        </button>

        <button
          type="button"
          className="store-product-image-button"
          onClick={goToDetail}
          aria-label={`View ${product.name}`}
        >
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = getCategoryFallbackImage(product.category);
              }}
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

        <span className="store-product-category">{product.category}</span>
      </div>

      <div className="store-product-content">
        {(product.brand || product.weight) && (
          <p className="store-product-meta">
            {product.brand}
            {product.brand && product.weight && <span>•</span>}
            {product.weight}
          </p>
        )}

        <h3>
          <button type="button" onClick={goToDetail}>
            {nameNode || product.name}
            <ArrowUpRight size={18} />
          </button>
        </h3>

        {product.price > 0 && (
          <div className="store-product-prices">
            <strong>₹{product.price.toLocaleString("en-IN")}</strong>
            {hasDiscount && (
              <del>₹{product.oldPrice.toLocaleString("en-IN")}</del>
            )}
          </div>
        )}

        {hasDiscount && (
          <p className="store-product-savings">
            You save ₹{(product.oldPrice - product.price).toLocaleString("en-IN")}
          </p>
        )}

        <div className="mt-auto pt-3">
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
                <ShoppingBag size={17} />
                Add to cart
                <Plus size={18} />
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
                  <Minus size={18} />
                </button>
                <span aria-live="polite">{qtyInCart} in cart</span>
                <button
                  type="button"
                  aria-label={`Increase ${product.name} quantity`}
                  disabled={qtyInCart >= product.stockCount}
                  onClick={() => updateQuantity(product.id, 1)}
                >
                  <Plus size={18} />
                </button>
              </div>
            )
          ) : (
            <button
              type="button"
              className="store-button store-product-add store-product-out-of-stock"
              disabled
            >
              Out of stock
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
