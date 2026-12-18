"use client";

import type { ReactNode } from "react";
import { Fragment, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  Heart,
  Info,
  Leaf,
  Minus,
  Package,
  Plus,
  Shield,
  ShoppingBag,
  Sparkles,
  Star,
  Timer,
  Utensils,
  Zap,
} from "lucide-react";
import type { Product } from "@/types/farminix";
import { PRODUCTS } from "@/lib/farminix/data";
import {
  computePackPricing,
  getCategoryFallbackImage,
  parseHowToUseStep,
  slugifyProduct,
} from "@/lib/farminix/utils";
import { ReviewMarquee } from "./RiceReviews";
import { useStore } from "./StoreContext";

function HighlightIcon({
  name,
  className = "h-8 w-8 text-purple-600",
}: {
  name: string;
  className?: string;
}) {
  const emojiMap: Record<string, string> = {
    "🌾": "leaf",
    "🌿": "leaf",
    "✨": "sparkles",
    "🍽️": "sparkles",
    "📦": "package",
    "⚡": "zap",
    "🛡️": "shield",
    "❤️": "heart",
    "⭐": "star",
  };
  const key = emojiMap[name] || name.trim().toLowerCase();
  switch (key) {
    case "sparkles":
      return <Sparkles className={className} aria-hidden="true" />;
    case "package":
      return <Package className={className} aria-hidden="true" />;
    case "zap":
      return <Zap className={className} aria-hidden="true" />;
    case "shield":
      return <Shield className={className} aria-hidden="true" />;
    case "heart":
      return <Heart className={className} aria-hidden="true" />;
    case "star":
      return <Star className={className} aria-hidden="true" />;
    default:
      return <Leaf className={className} aria-hidden="true" />;
  }
}

function DetailPanel({
  title,
  className,
  children,
}: {
  title: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <section className={`store-detail-content-section ${className}`}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function CatalogOnlyDetail({ product }: { product: Product }) {
  const router = useRouter();
  const fallback = getCategoryFallbackImage(product.category);
  const nutritionEntries = Object.entries(product.nutritionalInfo || {}).filter(
    ([, val]) => Boolean(val)
  );
  const reviews = (product.reviewsList || []).filter(
    (r) => r.enabled !== false && r.userName.trim() && r.comment.trim()
  );

  return (
    <div className="store-catalog-detail-page">
      <nav className="store-detail-breadcrumb">
        <button type="button" onClick={() => router.push("/products")}>
          ← Products
        </button>
        <span>/</span>
        <span>{product.category}</span>
        <span>/</span>
        <strong>{product.name}</strong>
      </nav>

      <header className="store-catalog-detail-hero">
        <div className="store-catalog-detail-image-wrap">
          <img
            src={product.image || fallback}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = fallback;
            }}
          />
          <span>{product.category}</span>
        </div>

        <div className="store-catalog-detail-intro">
          <p className="store-catalog-detail-category">
            Farminix <i>•</i> {product.category}
          </p>
          <h1>{product.name}</h1>
          <span className="store-catalog-detail-status">
            Product information
          </span>
          <p className="store-catalog-detail-copy">
            {product.description ||
              `${product.name} is part of our ${product.category} selection.`}
          </p>

          <div className="store-catalog-detail-facts">
            <span>
              <small>Category</small>
              <strong>{product.category}</strong>
            </span>
            <span>
              <small>Pack &amp; price</small>
              <strong>
                {product.price > 0 && product.weight
                  ? `${product.weight} · ₹${product.price.toLocaleString("en-IN")}`
                  : "Details being confirmed"}
              </strong>
            </span>
            <span>
              <small>Availability</small>
              <strong>{product.inStock ? "In stock" : "To be confirmed"}</strong>
            </span>
          </div>
          <p className="store-catalog-detail-note">
            Pack size, price and availability are shown once verified product
            information is available.
          </p>
        </div>
      </header>

      <div className="store-detail-content-layout">
        {product.highlights.length > 0 && (
          <DetailPanel
            title="Why You’ll Love It"
            className="store-detail-content-panel"
          >
            <ul>
              {product.highlights.map((h) => (
                <li key={h.title}>
                  <strong>{h.title}</strong>
                  <span>{h.desc}</span>
                </li>
              ))}
            </ul>
          </DetailPanel>
        )}

        {product.benefits.length > 0 && (
          <DetailPanel
            title="Benefits & Advantages"
            className="store-detail-content-panel"
          >
            <ul>
              {product.benefits.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </DetailPanel>
        )}

        {product.ingredients.length > 0 && (
          <DetailPanel
            title="Ingredients & Composition"
            className="store-detail-content-panel"
          >
            <p>{product.ingredients.join(", ")}</p>
          </DetailPanel>
        )}

        {nutritionEntries.length > 0 && (
          <DetailPanel
            title="Nutritional Information"
            className="store-detail-content-panel"
          >
            <dl>
              {nutritionEntries.map(([k, val]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{val}</dd>
                </div>
              ))}
            </dl>
          </DetailPanel>
        )}

        {product.specifications.length > 0 && (
          <DetailPanel
            title="Product Specifications"
            className="store-detail-content-panel"
          >
            <dl>
              {product.specifications.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
          </DetailPanel>
        )}

        {product.howToUse.length > 0 && (
          <DetailPanel
            title="How to Use / Preparation"
            className="store-detail-content-panel"
          >
            <ol>
              {product.howToUse.map((step, i) => (
                <li key={`${i}-${step}`}>{step}</li>
              ))}
            </ol>
          </DetailPanel>
        )}

        {product.storageInstructions && (
          <DetailPanel
            title="Storage Instructions"
            className="store-detail-content-panel"
          >
            <p>{product.storageInstructions}</p>
          </DetailPanel>
        )}

        {product.faqs.length > 0 && (
          <DetailPanel
            title="Frequently Asked Questions"
            className="store-detail-content-panel"
          >
            <dl>
              {product.faqs.map((f) => (
                <div key={f.question}>
                  <dt>{f.question}</dt>
                  <dd>{f.answer}</dd>
                </div>
              ))}
            </dl>
          </DetailPanel>
        )}

        {reviews.length > 0 && (
          <DetailPanel
            title="Customer Reviews"
            className="store-detail-content-panel"
          >
            <ReviewMarquee reviews={reviews} />
          </DetailPanel>
        )}
      </div>

      <button
        type="button"
        className="store-catalog-detail-back"
        onClick={() => router.push("/products")}
      >
        Browse all products
      </button>
    </div>
  );
}

export function ProductDetailView({ slug }: { slug: string }) {
  const product = useMemo(() => {
    const decoded = decodeURIComponent(slug || "");
    return (
      PRODUCTS.find((p) => slugifyProduct(p.name) === decoded) ||
      PRODUCTS.find((p) => p.id === decoded) ||
      null
    );
  }, [slug]);

  return (
    <ProductDetailInner
      key={product?.id || "not-found"}
      product={product}
    />
  );
}

function ProductDetailInner({ product }: { product: Product | null }) {
  const router = useRouter();
  const {
    cart,
    addToCart,
    updateQuantity,
    wishlist,
    toggleWishlist,
    setIsCartOpen,
    beginCheckout,
    recentIds,
    recordRecentlyViewed,
  } = useStore();

  const [selectedWeight, setSelectedWeight] = useState(
    product?.weight || ""
  );
  const [activeImage, setActiveImage] = useState(product?.image || "");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    if (product) {
      document.title = `${product.name} — Farminix Fresh Groceries`;
      recordRecentlyViewed(product.id);
    } else {
      document.title = "Product Not Found — Farminix";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  if (!product) {
    return (
      <div className="store-product-not-found w-full min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-purple-50 rounded-full flex items-center justify-center text-[#7C3AED] mb-4 text-3xl font-black">
          🛒
        </div>
        <h1 className="text-2xl font-black text-slate-900">
          Product Not Found
        </h1>
        <p className="text-sm text-slate-500 max-w-md mt-2 leading-relaxed">
          The product you are looking for may have been moved, renamed, or is
          no longer available in our inventory.
        </p>
        <div className="flex items-center gap-3 mt-6">
          <button
            type="button"
            onClick={() => router.push("/products")}
            className="px-6 py-3 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
          >
            Browse All Products
          </button>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (
    product.catalogOnly ||
    !(product.price > 0 && product.weight && product.image)
  ) {
    return <CatalogOnlyDetail product={product} />;
  }

  const { weight, price, oldPrice, discountPercentage, savings } =
    computePackPricing(product, selectedWeight);
  const cartEntry = cart.find(
    (item) => item.product.id === product.id && item.selectedWeight === weight
  );
  const qty = cartEntry ? cartEntry.quantity : 0;
  const isWishlisted = wishlist.includes(product.id);
  const gallery = [product.image, ...(product.galleryImages || [])].filter(
    Boolean
  );
  const highlights = product.highlights.filter(
    (h) => h.title.trim() && h.desc.trim()
  );
  const benefits = product.benefits.filter((b) => b.trim());
  const specs = product.specifications.filter(
    (s) => s.label.trim() && s.value.trim()
  );
  const howToUse = product.howToUse.filter((h) => h.trim());
  const faqs = product.faqs.filter(
    (f) => f.question.trim() && f.answer.trim()
  );
  const related = PRODUCTS.filter(
    (p) => p.id !== product.id && p.category === product.category && p.price > 0
  ).slice(0, 2);
  const bundleTotal =
    price + related.reduce((sum, item) => sum + item.price, 0);
  const recentProducts = recentIds
    .filter((id) => id !== product.id)
    .slice(0, 6)
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const unitPrice = (
    price /
    (weight.toLowerCase().includes("kg") ? parseFloat(weight) * 10 : 1)
  ).toFixed(2);

  return (
    <div className="store-product-detail w-full text-slate-900 pb-28 md:pb-16">
      <div className="border-b border-slate-100 bg-slate-50/60 py-3 sm:py-3.5">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center gap-3 sm:gap-4 text-xs">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="inline-flex items-center gap-1.5 font-bold text-slate-700 hover:text-[#7C3AED] transition-colors cursor-pointer shrink-0 pr-3 border-r border-slate-200"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <nav className="flex items-center gap-1.5 sm:gap-2 text-slate-500 font-medium overflow-x-auto no-scrollbar whitespace-nowrap">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="hover:text-[#7C3AED] transition-colors cursor-pointer"
            >
              Home
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() =>
                router.push(
                  `/products?category=${encodeURIComponent(product.category)}`
                )
              }
              className="hover:text-[#7C3AED] transition-colors cursor-pointer"
            >
              {product.category}
            </button>
            <span>/</span>
            <span className="text-slate-900 font-bold truncate max-w-[150px] sm:max-w-[280px]">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          <div className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-24">
            <div className="store-product-gallery relative w-full aspect-square bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 overflow-hidden flex items-center justify-center p-4 sm:p-6 group shadow-xs">
              <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex flex-col gap-1.5 sm:gap-2 z-10">
                {discountPercentage > 0 && (
                  <span className="store-gallery-savings">
                    Save {discountPercentage}%
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 backdrop-blur-md shadow-md border border-slate-200/60 flex items-center justify-center text-slate-400 hover:text-red-500 hover:scale-110 active:scale-95 transition-all cursor-pointer z-10"
                title={
                  isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"
                }
              >
                <Heart
                  className={`w-4 h-4 sm:w-5 sm:h-5 transition-colors ${
                    isWishlisted ? "fill-red-500 text-red-500" : ""
                  }`}
                />
              </button>
              <img
                src={activeImage || product.image}
                alt={product.name}
                className="w-full h-full object-contain transform group-hover:scale-105 transition-transform duration-500 ease-out"
              />
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto py-1">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl border-2 bg-white p-1 transition-all cursor-pointer shrink-0 overflow-hidden ${
                    (activeImage || product.image) === imgUrl
                      ? "border-[#7C3AED] ring-2 ring-purple-200"
                      : "border-slate-200 opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} ${idx + 1}`}
                    className="w-full h-full object-contain"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="store-product-intro lg:col-span-7 flex flex-col text-left space-y-4 sm:space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 bg-purple-100/80 border border-purple-200 text-[#7C3AED] text-[10px] sm:text-[11px] font-black uppercase tracking-wider rounded-lg mb-2">
                <span>{product.brand}</span>
                <span>•</span>
                <span>{product.category}</span>
              </div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 leading-tight tracking-tight break-words">
                {product.name}
              </h1>
            </div>

            <div className="store-product-price-panel p-3.5 sm:p-4 bg-slate-50/80 border border-slate-200/80 rounded-2xl flex flex-col sm:flex-row sm:items-baseline justify-between gap-3">
              <div>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="text-2xl sm:text-3xl font-black text-[#7C3AED]">
                    ₹{price.toLocaleString("en-IN")}
                  </span>
                  {oldPrice && oldPrice > price && (
                    <span className="text-base sm:text-lg font-bold text-slate-400 line-through">
                      MRP ₹{oldPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                  {discountPercentage > 0 && (
                    <span className="bg-orange-100 text-[#C2410C] border border-orange-200 text-xs font-black px-2.5 py-1 rounded-lg">
                      {savings > 0
                        ? `₹${savings.toLocaleString("en-IN")} OFF | `
                        : ""}
                      {discountPercentage}% OFF
                    </span>
                  )}
                </div>
                <div className="text-[10px] sm:text-[11px] font-semibold text-slate-500 mt-1">
                  MRP inclusive of all taxes • Unit Price: ₹{unitPrice}/100g
                </div>
              </div>

              <div>
                {product.inStock ? (
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-xl text-xs font-extrabold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>In Stock ({product.stockCount} units)</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 border border-red-200 px-2.5 py-1 rounded-xl text-xs font-extrabold">
                    Currently Out of Stock
                  </span>
                )}
              </div>
            </div>

            {product.weightOptions.length > 0 && (
              <div>
                <label className="text-xs font-black text-slate-700 uppercase tracking-wider block mb-2">
                  Select Pack Size
                </label>
                <div className="flex items-center gap-3 flex-wrap">
                  {product.weightOptions.map((opt) => {
                    const isSelected = weight === opt;
                    const optPrice = computePackPricing(product, opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedWeight(opt)}
                        className={`px-4 py-2.5 text-xs font-black rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                          isSelected
                            ? "border-[#7C3AED] bg-purple-50 text-[#7C3AED] ring-2 ring-purple-200 shadow-xs"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <span>{opt}</span>
                        <div className="flex items-baseline gap-1 text-[10px] font-bold text-slate-500">
                          <span>₹{optPrice.price}</span>
                          {optPrice.oldPrice &&
                            optPrice.oldPrice > optPrice.price && (
                              <span className="line-through text-slate-400 text-[9px]">
                                ₹{optPrice.oldPrice}
                              </span>
                            )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-3 pt-2">
              <div className="store-detail-actions flex flex-col sm:flex-row items-center gap-3">
                <div className="w-full sm:flex-1">
                  {product.inStock ? (
                    qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => addToCart(product, weight)}
                        className="w-full h-12 sm:h-14 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-black rounded-2xl flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer active:scale-98"
                      >
                        <ShoppingBag className="w-5 h-5" />
                        <span>Add to Cart • ₹{price}</span>
                      </button>
                    ) : (
                      <div className="store-detail-quantity h-12 sm:h-14 px-4 rounded-2xl flex items-center justify-between">
                        <span>In Cart</span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(product.id, -1, weight)
                            }
                            className="w-8 h-8 rounded-full flex items-center justify-center"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="font-black text-base w-6 text-center">
                            {qty}
                          </span>
                          <button
                            type="button"
                            disabled={qty >= product.stockCount}
                            onClick={() =>
                              updateQuantity(product.id, 1, weight)
                            }
                            className="w-8 h-8 rounded-full flex items-center justify-center"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="w-full h-12 sm:h-14 bg-slate-100 text-slate-400 text-sm font-bold rounded-2xl cursor-not-allowed"
                    >
                      Out of Stock
                    </button>
                  )}
                </div>

                {product.inStock && (
                  <button
                    type="button"
                    onClick={() => {
                      if (qty === 0) addToCart(product, weight);
                      beginCheckout();
                    }}
                    className="store-detail-buy h-12 sm:h-14 px-6 bg-slate-900 hover:bg-slate-800 text-white text-sm font-black rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span>Buy Now</span>
                  </button>
                )}
              </div>
            </div>

            {product.description && (
              <div className="pt-4 border-t border-slate-100">
                <h2 className="text-base font-black text-slate-900 mb-2">
                  About This Product
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}
          </div>
        </div>

        {product.storageInstructions && (
          <div className="mt-12 p-6 sm:p-8 bg-white border border-slate-200/80 rounded-3xl text-left">
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-3">
              Storage Instructions
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {product.storageInstructions}
            </p>
          </div>
        )}

        {highlights.length > 0 && (
          <div className="mt-14 pt-10 border-t border-slate-100">
            <div className="text-center mb-8">
              <span className="text-[11px] font-black text-[#7C3AED] uppercase tracking-widest">
                Premium Features
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                Why You&apos;ll Love It
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {highlights.map((h) => (
                <div
                  key={h.title}
                  className="p-5 bg-purple-50/50 border border-purple-100 rounded-2xl flex items-start gap-4"
                >
                  <HighlightIcon
                    name={h.icon}
                    className="h-8 w-8 shrink-0 text-purple-600"
                  />
                  <div className="text-left">
                    <h3 className="text-xs font-black text-slate-900">
                      {h.title}
                    </h3>
                    <p className="text-[11px] font-medium text-slate-600 mt-1 leading-normal">
                      {h.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {benefits.length > 0 && (
          <div className="mt-12 p-6 sm:p-8 bg-slate-50/70 border border-slate-200/70 rounded-3xl">
            <h2 className="text-base font-black text-slate-900 uppercase tracking-wider mb-4 text-left">
              Benefits &amp; Advantages
            </h2>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-700 text-left font-medium">
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            {product.ingredients.length > 0 && (
              <div className="p-6 bg-white border border-slate-200/80 rounded-3xl text-left shadow-2xs">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Leaf className="w-4 h-4 text-purple-600" />
                  <span>Ingredients &amp; Composition</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 font-semibold leading-relaxed">
                  {product.ingredients.join(", ")}
                </p>
              </div>
            )}

            {Object.values(product.nutritionalInfo).some(Boolean) && (
              <div className="p-6 bg-white border border-slate-200/80 rounded-3xl text-left shadow-2xs">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-purple-600" />
                  <span>
                    Nutritional Information
                    {product.nutritionBasis
                      ? ` (${product.nutritionBasis})`
                      : ""}
                  </span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {Object.entries(product.nutritionalInfo)
                    .filter(([, v]) => Boolean(v))
                    .map(([k, v]) => (
                      <div
                        key={k}
                        className="p-3 bg-purple-50 rounded-xl text-center border border-purple-100"
                      >
                        <div className="text-[10px] font-bold text-slate-500 uppercase">
                          {k}
                        </div>
                        <div className="text-xs sm:text-sm font-black text-purple-700 mt-0.5 break-words">
                          {v}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          {specs.length > 0 && (
            <div className="p-6 sm:p-8 bg-white border border-slate-200/90 rounded-3xl text-left shadow-xs">
              <h3 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider mb-5 flex items-center gap-2">
                <Info className="w-4 h-4 text-purple-600" />
                <span>PRODUCT SPECIFICATIONS</span>
              </h3>
              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                {specs.map((s) => (
                  <div
                    key={s.label}
                    className="py-3 sm:py-3.5 grid grid-cols-1 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2 sm:gap-4"
                  >
                    <span className="font-bold text-slate-500 break-words">
                      {s.label}
                    </span>
                    <span className="font-extrabold text-slate-900 sm:text-right leading-relaxed break-words">
                      {s.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {howToUse.length > 0 && (
          <div className="mt-12 p-6 sm:p-8 bg-white border border-slate-200/90 rounded-3xl text-left shadow-2xs">
            <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-slate-100">
              <Utensils className="w-5 h-5 text-purple-600" />
              <h3 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider">
                How to Use / Preparation
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              {howToUse.map((stepText, i) => {
                const parsed = parseHowToUseStep(stepText, i);
                const icons = [Flame, Utensils, Timer];
                const StepIcon = icons[i % icons.length];
                return (
                  <div
                    key={parsed.stepNum}
                    className="p-5 sm:p-6 bg-slate-50/70 hover:bg-purple-50/30 border border-slate-200/80 hover:border-purple-200 rounded-2xl transition-all duration-200 flex flex-col justify-start space-y-3 group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-lg bg-purple-100 text-[#7C3AED] font-black text-xs tracking-wider">
                        Method 0{parsed.stepNum}
                      </span>
                      <StepIcon className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-900 group-hover:text-[#7C3AED] transition-colors">
                        {parsed.title}
                      </h4>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed mt-2">
                        {parsed.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {related.length > 0 && (
          <div className="mt-14 p-6 sm:p-8 bg-gradient-to-r from-purple-900 via-purple-800 to-indigo-900 text-white rounded-3xl text-left shadow-xl">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <span className="text-[10px] font-black text-yellow-300 uppercase tracking-widest bg-white/10 px-2.5 py-1 rounded-md">
                  Bundle Deal • Save More
                </span>
                <h2 className="text-xl sm:text-2xl font-black mt-2">
                  Frequently Bought Together
                </h2>
                <p className="text-xs text-purple-200 mt-1">
                  Combine these essential items and complete your order in
                  1-click.
                </p>
                <div className="flex items-center gap-3 mt-4 flex-wrap">
                  <div className="flex items-center gap-2 bg-white/10 p-2 rounded-xl border border-white/20">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-10 h-10 object-contain rounded-lg bg-white p-1"
                    />
                    <span className="text-xs font-bold text-white truncate max-w-[120px]">
                      {product.name}
                    </span>
                  </div>
                  {related.map((item) => (
                    <Fragment key={item.id}>
                      <span className="text-lg font-black text-yellow-300">
                        +
                      </span>
                      <div className="flex items-center gap-2 bg-white/10 p-2 rounded-xl border border-white/20">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-10 h-10 object-contain rounded-lg bg-white p-1"
                        />
                        <span className="text-xs font-bold text-white truncate max-w-[120px]">
                          {item.name}
                        </span>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>
              <div className="flex flex-col items-center md:items-end gap-2 shrink-0 bg-white/10 p-4 rounded-2xl border border-white/20">
                <div className="text-xs text-purple-200">Combined Total:</div>
                <div className="text-2xl font-black text-yellow-300">
                  ₹{bundleTotal}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(product, weight);
                    related.forEach((item) => addToCart(item, item.weight));
                    setIsCartOpen(true);
                  }}
                  className="px-6 py-3 bg-[#EA580C] hover:bg-orange-600 text-white text-xs font-black rounded-xl shadow-lg transition-all cursor-pointer active:scale-95 flex items-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add Bundle to Cart</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {faqs.length > 0 && (
          <div className="mt-14 pt-10 border-t border-slate-100 text-left">
            <div className="mb-6">
              <span className="text-[11px] font-black text-[#7C3AED] uppercase tracking-widest">
                Got Questions?
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
                Frequently Asked Questions
              </h2>
            </div>
            <div className="space-y-3 max-w-4xl">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.question}
                    className="border border-slate-200/80 rounded-2xl overflow-hidden bg-white shadow-2xs"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full p-4 text-left flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#7C3AED] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <ReviewMarquee reviews={product.reviewsList} />

        {recentProducts.length > 0 && (
          <div className="mt-14 pt-10 border-t border-slate-100 text-left">
            <div className="mb-6">
              <span className="text-[11px] font-black text-[#7C3AED] uppercase tracking-widest">
                Browsing History
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
                Recently Viewed
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {recentProducts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    router.push(`/product/${slugifyProduct(item.name)}`)
                  }
                  className="bg-white rounded-2xl p-3 border border-slate-200/80 hover:border-purple-300 flex flex-col items-center gap-2 cursor-pointer transition-all duration-200 shadow-2xs hover:-translate-y-1"
                >
                  <div className="w-full aspect-square bg-white rounded-xl overflow-hidden p-2">
                    <img
                      src={item.image || getCategoryFallbackImage(item.category)}
                      alt={item.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="text-xs font-bold text-slate-800 text-center line-clamp-1 w-full">
                    {item.name}
                  </div>
                  {item.price > 0 && (
                    <div className="text-xs font-black text-[#7C3AED]">
                      ₹{item.price}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
