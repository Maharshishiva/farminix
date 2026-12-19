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
  Star,
  Timer,
  Utensils,
  Zap,
} from "lucide-react";
import type { Product } from "@/types/farminix";
import {
  computePackPricing,
  getCategoryFallbackImage,
  parseHowToUseStep,
  slugifyProduct,
} from "@/lib/farminix/utils";
import { ReviewMarquee } from "./RiceReviews";
import { FallbackImage } from "./FallbackImage";
import { useStore } from "./StoreContext";

function HighlightIcon({
  name,
  className = "h-7 w-7 text-[#4f1891]",
}: {
  name: string;
  className?: string;
}) {
  const emojiMap: Record<string, string> = {
    "🌾": "leaf",
    "🌿": "leaf",
    "✅": "check",
    "🍽️": "utensils",
    "📦": "package",
    "⚡": "zap",
    "🛡️": "shield",
    "❤️": "heart",
    "⭐": "star",
  };
  const key = emojiMap[name] || name.trim().toLowerCase();
  switch (key) {
    case "check":
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case "utensils":
      return <Utensils className={className} aria-hidden="true" />;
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
          <FallbackImage
            src={product.image}
            fallbackSrc={fallback}
            alt={product.name}
            width={800}
            height={800}
          />
          <span>{product.category}</span>
        </div>

        <div className="store-catalog-detail-intro">
          <p className="store-catalog-detail-category">
            Farminix <i>•</i> {product.category}
          </p>
          <h1>{product.name}</h1>
          <span className="store-catalog-detail-status">
            Upcoming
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
              <strong>{product.inStock ? "In stock" : "Upcoming"}</strong>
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
                  <strong>{h.title}: </strong>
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
        className="store-catalog-detail-back cursor-pointer"
        onClick={() => router.push("/products")}
      >
        Browse all products
      </button>
    </div>
  );
}

export function ProductDetailView({ slug }: { slug: string }) {
  const { allProducts } = useStore();
  const product = useMemo(() => {
    const decoded = decodeURIComponent(slug || "");
    return (
      allProducts.find((p) => slugifyProduct(p.name) === decoded) ||
      allProducts.find((p) => p.id === decoded) ||
      null
    );
  }, [allProducts, slug]);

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
    allProducts,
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
      <div className="w-full min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-[#ffdf23] border border-[#e4dcc9] shadow-[0_10px_24px_-20px_rgba(20,18,16,0.2)] rounded-full flex items-center justify-center mb-4 text-3xl">
          🛒
        </div>
        <h1 className="zoff-font-display text-3xl font-extrabold text-[#141210]">
          Product Not Found
        </h1>
        <p className="text-sm text-[#4a4640] max-w-md mt-2 leading-relaxed">
          The product you are looking for may have been moved, renamed, or is
          no longer available in our inventory.
        </p>
        <div className="flex items-center gap-3 mt-6">
          <button
            type="button"
            onClick={() => router.push("/products")}
            className="store-button cursor-pointer"
          >
            Browse All Products
          </button>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="zoff-btn-outline cursor-pointer"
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
  const related = allProducts.filter(
    (p) => p.id !== product.id && p.category === product.category && p.price > 0
  ).slice(0, 2);
  const bundleTotal =
    price + related.reduce((sum, item) => sum + item.price, 0);
  const recentProducts = recentIds
    .filter((id) => id !== product.id)
    .slice(0, 6)
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const unitPrice = (
    price /
    (weight.toLowerCase().includes("kg") ? parseFloat(weight) * 10 : 1)
  ).toFixed(2);

  return (
    <div className="store-product-detail w-full text-[#141210] pb-24 lg:pb-20">
      <div className="border-b border-[#141210]/12 bg-[#f5efe4] py-3">
        <div className="store-container flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="inline-flex items-center gap-1.5 font-bold text-[#141210] hover:text-[#4f1891] transition-colors cursor-pointer shrink-0 pr-3 border-r border-[#141210]/20"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <nav className="zoff-font-mono text-[11px] uppercase flex items-center gap-2 text-[#4a4640] overflow-x-auto whitespace-nowrap">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="hover:text-[#4f1891] cursor-pointer"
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
              className="hover:text-[#4f1891] cursor-pointer"
            >
              {product.category}
            </button>
            <span>/</span>
            <span className="text-[#141210] font-bold truncate max-w-[180px] sm:max-w-[300px]">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      <div className="store-container pt-6 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-6 flex flex-col sm:flex-row gap-3.5 lg:sticky lg:top-24">
            <div className="flex sm:flex-col items-center gap-2.5 overflow-x-auto order-2 sm:order-1">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-[1.5px] bg-[#f5efe4] p-1.5 transition-all cursor-pointer shrink-0 overflow-hidden ${
                    (activeImage || product.image) === imgUrl
                      ? "border-[#4f1891] border-[#4f1891]/40"
                      : "border-[#141210]/25 opacity-75 hover:opacity-100"
                  }`}
                >
                  <FallbackImage
                    src={imgUrl}
                    fallbackSrc={getCategoryFallbackImage(product.category)}
                    alt={`${product.name} ${idx + 1}`}
                    width={160}
                    height={160}
                    className="w-full h-full object-contain"
                  />
                </button>
              ))}
            </div>

            <div className="order-1 sm:order-2 flex-1 relative w-full aspect-square bg-[#f5efe4] rounded-3xl border-2 border-[#4f1891] shadow-[0_16px_36px_-26px_rgba(20,18,16,0.24)] overflow-hidden flex items-center justify-center p-6 sm:p-8 group">
              <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10">
                {product.badges.slice(0, 2).map((badge) => (
                  <span
                    key={badge}
                    className="bg-[#4f1891] text-[#fbf7ee] zoff-font-mono text-[10px] font-bold uppercase px-2.5 py-1 rounded-md"
                  >
                    {badge}
                  </span>
                ))}
                {discountPercentage > 0 && (
                  <span className="bg-[#ffdf23] text-[#141210] border border-[#141210] zoff-font-mono text-[10px] font-bold uppercase px-2.5 py-1 rounded-md">
                    Save {discountPercentage}%
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white border border-[#e4dcc9] flex items-center justify-center text-[#5b5046] hover:text-[#4f1891] transition-transform hover:scale-105 cursor-pointer z-10"
                title={
                  isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"
                }
              >
                <Heart
                  className={`w-5 h-5 ${
                    isWishlisted ? "fill-[#4f1891] text-[#4f1891]" : ""
                  }`}
                />
              </button>

              <FallbackImage
                src={activeImage || product.image}
                fallbackSrc={getCategoryFallbackImage(product.category)}
                alt={product.name}
                width={1024}
                height={1024}
                className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </div>

          <div className="store-product-intro lg:col-span-6 flex flex-col text-left space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="store-eyebrow">
                  {product.brand} • {product.category}
                </span>
                {product.reviewsList.length > 0 && (
                  <span className="zoff-font-mono text-xs font-bold text-[#141210] flex items-center gap-1">
                    <span className="text-[#d97706]">★★★★★</span>
                    {product.reviewsList.length} reviews
                  </span>
                )}
              </div>
              <h1 className="zoff-heading-yellow text-[28px] sm:text-5xl">
                {product.name}.
              </h1>
            </div>

            {product.description && (
              <p className="text-sm sm:text-base text-[#3d3833] leading-relaxed">
                {product.description}
              </p>
            )}

            <div className="bg-white border border-[#e4dcc9] rounded-2xl p-4 sm:p-5 shadow-[0_10px_24px_-20px_rgba(20,18,16,0.2)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="zoff-font-display text-3xl sm:text-4xl font-extrabold text-[#4f1891]">
                    ₹{price.toLocaleString("en-IN")}
                  </span>
                  {oldPrice && oldPrice > price && (
                    <span className="text-base font-bold text-[#7c7166] line-through">
                      MRP ₹{oldPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                  {discountPercentage > 0 && (
                    <span className="bg-[#ffdf23] text-[#141210] border border-[#141210] zoff-font-mono text-xs font-bold px-2.5 py-0.5 rounded-full">
                      {savings > 0
                        ? `₹${savings.toLocaleString("en-IN")} OFF · `
                        : ""}
                      {discountPercentage}% OFF
                    </span>
                  )}
                </div>
                <div className="zoff-font-mono text-[11px] text-[#4a4640] mt-1.5">
                  MRP inclusive of all taxes · Unit Price: ₹{unitPrice}/100g
                </div>
              </div>

              <div>
                {product.inStock ? (
                  <span className="inline-flex items-center gap-1.5 bg-[#dff1dc] text-[#166534] border border-[#141210] px-3 py-1.5 rounded-full zoff-font-mono text-[11px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>In Stock ({product.stockCount} units)</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 border border-red-300 px-3 py-1.5 rounded-full text-xs font-bold">
                    Currently Out of Stock
                  </span>
                )}
              </div>
            </div>

            {product.weightOptions.length > 0 && (
              <div>
                <span className="zoff-font-mono text-xs font-bold text-[#141210] uppercase tracking-wider block mb-2.5">
                  Pack size
                </span>
                <div className="flex items-center gap-3 flex-wrap">
                  {product.weightOptions.map((opt) => {
                    const isSelected = weight === opt;
                    const optPrice = computePackPricing(product, opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedWeight(opt)}
                        className={`relative px-5 py-3 text-left rounded-xl border-[1.5px] transition-all cursor-pointer flex flex-col gap-0.5 min-w-[125px] ${
                          isSelected
                            ? "border-[#4f1891] bg-[#ffdf23]/40 shadow-[0_10px_24px_-20px_rgba(20,18,16,0.2)]"
                            : "border-[#141210]/30 bg-white hover:border-[#141210]"
                        }`}
                      >
                        <span className="text-[9px] zoff-font-mono font-bold uppercase bg-[#4f1891] text-white px-2 py-0.5 rounded-full self-start mb-1">
                          FAMILY PACK
                        </span>
                        <span className="font-extrabold text-sm">{opt}</span>
                        <div className="flex items-baseline gap-1.5 text-xs font-bold text-[#4a4640]">
                          <span>₹{optPrice.price}</span>
                          {optPrice.oldPrice &&
                            optPrice.oldPrice > optPrice.price && (
                              <span className="line-through text-[#8c7e70] text-[10px]">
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

            <div className="flex flex-col sm:flex-row items-stretch gap-3 pt-1">
              <div className="flex-1">
                {product.inStock ? (
                  qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => addToCart(product, weight)}
                      className="store-button w-full h-14 text-sm cursor-pointer"
                    >
                      <ShoppingBag className="w-5 h-5" />
                      <span>Add to Cart • ₹{price}</span>
                    </button>
                  ) : (
                    <div className="h-14 px-5 rounded-xl border border-[#e4dcc9] bg-[#4f1891] text-white shadow-[0_10px_24px_-20px_rgba(20,18,16,0.2)] flex items-center justify-between">
                      <span className="font-extrabold text-sm">In Cart</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          aria-label={`Decrease ${product.name} quantity`}
                          onClick={() =>
                            updateQuantity(product.id, -1, weight)
                          }
                          className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-black text-base w-6 text-center">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase ${product.name} quantity`}
                          disabled={qty >= product.stockCount}
                          onClick={() => updateQuantity(product.id, 1, weight)}
                          className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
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
                    className="store-button w-full h-14"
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
                  className="zoff-btn-yellow h-14 px-7 cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Buy Now</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
              {[
                {
                  title: "26 Kg Moisture-Lock",
                  sub: "Heavy-duty woven sack",
                },
                {
                  title: "FSSAI Traceable",
                  sub: "Lic 20126142000933",
                },
                {
                  title: "Zero Chemical Polish",
                  sub: "100% quality milled rice",
                },
              ].map((badge) => (
                <div
                  key={badge.title}
                  className="bg-[#ffdf23]/25 border border-[#e4dcc9] rounded-xl p-3"
                >
                  <strong className="block text-xs font-extrabold text-[#4f1891]">
                    {badge.title}
                  </strong>
                  <span className="block text-[11px] font-medium text-[#3d3833] mt-0.5">
                    {badge.sub}
                  </span>
                </div>
              ))}
            </div>

            {product.storageInstructions && (
              <div className="bg-white border border-[#e4dcc9] rounded-2xl p-4">
                <h2 className="zoff-font-mono text-xs font-bold uppercase tracking-wider text-[#141210] mb-1.5">
                  Storage Instructions
                </h2>
                <p className="text-xs sm:text-sm text-[#3d3833] leading-relaxed">
                  {product.storageInstructions}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {highlights.length > 0 && (
        <section className="mt-14 bg-[#4f1891] border-y-[1.5px] border-[#141210] py-12 sm:py-16">
          <div className="store-container">
            <div className="mb-8 text-left">
              <span className="zoff-font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#ffdf23]">
                Premium Features
              </span>
              <h2 className="zoff-heading-cream text-3xl sm:text-5xl mt-1">
                Why You&apos;ll <span className="text-[#ffdf23]">Love It.</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {highlights.map((h, idx) => {
                const fills = ["#fef7d7", "#ffffff", "#dff1dc", "#f3ecfa"];
                return (
                  <div
                    key={h.title}
                    className="p-5 border border-[#e4dcc9] rounded-2xl shadow-[0_10px_24px_-20px_rgba(20,18,16,0.2)] flex flex-col gap-3"
                    style={{ backgroundColor: fills[idx % fills.length] }}
                  >
                    <div className="w-10 h-10 rounded-xl bg-white border border-[#141210] flex items-center justify-center">
                      <HighlightIcon
                        name={h.icon}
                        className="h-5 w-5 text-[#4f1891]"
                      />
                    </div>
                    <h3 className="zoff-font-display text-lg font-extrabold text-[#141210]">
                      {h.title}
                    </h3>
                    <p className="text-xs sm:text-sm font-medium text-[#3d3833] leading-relaxed">
                      {h.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <div className="store-container space-y-12 pt-12">
        {benefits.length > 0 && (
          <div className="p-6 sm:p-8 bg-white border border-[#e4dcc9] rounded-2xl shadow-[0_14px_30px_-24px_rgba(20,18,16,0.22)]">
            <h2 className="zoff-font-display text-2xl font-extrabold text-[#141210] mb-4 text-left">
              Benefits &amp; Advantages
            </h2>
            <ul className="grid sm:grid-cols-2 gap-3 text-xs sm:text-sm text-[#3d3833] text-left font-medium">
              {benefits.map((b) => (
                <li
                  key={b}
                  className="flex items-start gap-2.5 bg-[#fbf7ee] p-3.5 rounded-xl border border-[#141210]/12"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#1e8a4c] shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {howToUse.length > 0 && (
          <div className="p-6 sm:p-8 bg-white border border-[#e4dcc9] rounded-2xl shadow-[0_14px_30px_-24px_rgba(20,18,16,0.22)] text-left">
            <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-dashed border-[#141210]/20">
              <Utensils className="w-5 h-5 text-[#4f1891]" />
              <h3 className="zoff-font-mono text-xs sm:text-sm font-bold text-[#141210] uppercase tracking-wider">
                How to Use / Preparation
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {howToUse.map((stepText, i) => {
                const parsed = parseHowToUseStep(stepText, i);
                const icons = [Flame, Utensils, Timer];
                const StepIcon = icons[i % icons.length];
                return (
                  <div
                    key={parsed.stepNum}
                    className="p-5 bg-[#fbf7ee] border border-[#e4dcc9] rounded-2xl flex flex-col justify-start space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-full bg-[#ffdf23] border border-[#141210] zoff-font-mono font-bold text-[11px]">
                        Method 0{parsed.stepNum}
                      </span>
                      <StepIcon className="w-5 h-5 text-[#4f1891]" />
                    </div>
                    <div>
                      <h4 className="zoff-font-display text-base font-extrabold text-[#141210]">
                        {parsed.title}
                      </h4>
                      <p className="text-xs text-[#3d3833] font-medium leading-relaxed mt-2">
                        {parsed.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {(specs.length > 0 ||
        Object.values(product.nutritionalInfo).some(Boolean)) && (
        <section className="mt-14 bg-[#4f1891] border-y-[1.5px] border-[#141210] py-14">
          <div className="store-container max-w-5xl mx-auto">
            <div className="text-center mb-8">
              <span className="zoff-font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#ffdf23]">
                VERIFIED PACK RECORD
              </span>
              <h2 className="zoff-heading-cream text-3xl sm:text-5xl mt-1">
                Product Specifications &amp;{" "}
                <span className="text-[#ffdf23]">Nutrition.</span>
              </h2>
            </div>

            <div className="bg-[#fbf7ee] text-[#141210] rounded-3xl border-2 border-[#ffdf23] p-6 sm:p-10 shadow-[5px_5px_0_#4f1891] relative">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {specs.length > 0 && (
                  <div className="lg:col-span-7">
                    <h3 className="zoff-font-mono text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-2 text-[#4f1891]">
                      <Info className="w-4 h-4" />
                      <span>PRODUCT SPECIFICATIONS</span>
                    </h3>
                    <div className="divide-y divide-dashed divide-[#141210]/20 text-xs sm:text-sm">
                      {specs.map((s) => (
                        <div
                          key={s.label}
                          className="py-3 grid grid-cols-1 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1.8fr)] gap-1 sm:gap-4"
                        >
                          <span className="font-semibold text-[#4a4640]">
                            {s.label}
                          </span>
                          <span className="font-extrabold text-[#141210] sm:text-right break-words">
                            {s.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="lg:col-span-5 space-y-6">
                  {product.ingredients.length > 0 && (
                    <div className="bg-white border border-[#e4dcc9] rounded-2xl p-4">
                      <h3 className="zoff-font-mono text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                        <Leaf className="w-4 h-4 text-[#1e8a4c]" />
                        <span>Ingredients &amp; Composition</span>
                      </h3>
                      <p className="text-xs sm:text-sm font-semibold text-[#3d3833]">
                        {product.ingredients.join(", ")}
                      </p>
                    </div>
                  )}

                  {Object.values(product.nutritionalInfo).some(Boolean) && (
                    <div className="bg-white border border-[#e4dcc9] rounded-2xl p-4">
                      <h3 className="zoff-font-mono text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-[#4f1891]" />
                        <span>
                          Nutritional Information
                          {product.nutritionBasis
                            ? ` (${product.nutritionBasis})`
                            : ""}
                        </span>
                      </h3>
                      <div className="grid grid-cols-2 gap-2.5">
                        {Object.entries(product.nutritionalInfo)
                          .filter(([, v]) => Boolean(v))
                          .map(([k, v]) => (
                            <div
                              key={k}
                              className="p-2.5 bg-[#f5efe4] rounded-xl border border-[#141210]/15"
                            >
                              <div className="zoff-font-mono text-[10px] font-bold text-[#4a4640] uppercase">
                                {k}
                              </div>
                              <div className="text-xs font-black text-[#141210] mt-0.5 break-words">
                                {v}
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="store-container pt-12 space-y-12">
        {related.length > 0 && (
          <div className="p-6 sm:p-8 bg-[#4f1891] text-white border border-[#e4dcc9] rounded-3xl text-left shadow-[0_16px_36px_-26px_rgba(20,18,16,0.24)]">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <span className="zoff-font-mono text-[10px] font-bold text-[#141210] uppercase tracking-widest bg-[#ffdf23] px-2.5 py-1 rounded-full">
                  Bundle Deal • Save More
                </span>
                <h2 className="zoff-heading-cream text-2xl sm:text-3xl mt-3">
                  Frequently Bought Together
                </h2>
                <p className="text-xs text-white/80 mt-1">
                  Combine these essential items and complete your order in
                  1-click.
                </p>
                <div className="flex items-center gap-3 mt-4 flex-wrap">
                  <div className="flex items-center gap-2 bg-white/10 p-2 rounded-xl border border-white/25">
                    <FallbackImage
                      src={product.image}
                      fallbackSrc={getCategoryFallbackImage(product.category)}
                      alt={product.name}
                      width={80}
                      height={80}
                      className="w-10 h-10 object-contain rounded-lg bg-white p-1"
                    />
                    <span className="text-xs font-bold text-white truncate max-w-[140px]">
                      {product.name}
                    </span>
                  </div>
                  {related.map((item) => (
                    <Fragment key={item.id}>
                      <span className="text-lg font-black text-[#ffdf23]">
                        +
                      </span>
                      <div className="flex items-center gap-2 bg-white/10 p-2 rounded-xl border border-white/25">
                        <FallbackImage
                          src={item.image}
                          fallbackSrc={getCategoryFallbackImage(item.category)}
                          alt={item.name}
                          width={80}
                          height={80}
                          className="w-10 h-10 object-contain rounded-lg bg-white p-1"
                        />
                        <span className="text-xs font-bold text-white truncate max-w-[140px]">
                          {item.name}
                        </span>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>
              <div className="flex flex-col items-center md:items-end gap-2 shrink-0 w-full md:w-auto bg-white/10 p-4 rounded-2xl border border-white/25">
                <div className="zoff-font-mono text-xs text-[#ffdf23]">
                  Combined Total:
                </div>
                <div className="zoff-font-display text-3xl font-extrabold text-[#ffdf23]">
                  ₹{bundleTotal}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(product, weight);
                    related.forEach((item) => addToCart(item, item.weight));
                    setIsCartOpen(true);
                  }}
                  className="store-button w-full sm:w-auto cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add Bundle to Cart</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {faqs.length > 0 && (
          <div className="pt-2 text-left">
            <div className="mb-6">
              <span className="store-eyebrow mb-2">Got Questions?</span>
              <h2 className="zoff-heading-warm text-3xl sm:text-4xl mt-2">
                Frequently Asked Questions
              </h2>
            </div>
            <div className="space-y-3 max-w-4xl">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.question}
                    className="border border-[#e4dcc9] rounded-2xl overflow-hidden bg-white border-[#e4dcc9]"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full p-4 text-left flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-[#141210] hover:bg-[#fbf7ee] transition-colors cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#4f1891] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#4a4640] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 text-xs sm:text-sm text-[#3d3833] leading-relaxed border-t border-dashed border-[#141210]/15 pt-3">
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
          <div className="pt-6 border-t border-[#141210]/15 text-left">
            <div className="mb-6">
              <span className="store-eyebrow mb-2">Browsing History</span>
              <h2 className="zoff-font-display text-2xl sm:text-3xl font-extrabold text-[#141210] mt-1">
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
                  className="bg-white rounded-2xl p-3 border border-[#e4dcc9] hover:border-[#4f1891] flex flex-col items-center gap-2 cursor-pointer border-[#e4dcc9] hover:-translate-y-0.5 transition-all"
                >
                  <div className="w-full aspect-square bg-[#f5efe4] rounded-xl overflow-hidden p-2">
                    <FallbackImage
                      src={item.image}
                      fallbackSrc={getCategoryFallbackImage(item.category)}
                      alt={item.name}
                      width={300}
                      height={300}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="text-xs font-bold text-[#141210] text-center line-clamp-1 w-full">
                    {item.name}
                  </div>
                  {item.price > 0 && (
                    <div className="text-xs font-black text-[#4f1891]">
                      ₹{item.price}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {product.inStock && (
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-[#e4dcc9] bg-[#fbf7ee]/95 backdrop-blur-md px-3.5 pt-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] shadow-[0_-10px_28px_-14px_rgba(20,18,16,0.22)]">
          <div className="flex items-center justify-between gap-2.5 max-w-lg mx-auto">
            <div className="min-w-0">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#4a4640] truncate">
                {weight}
              </div>
              <div className="text-lg font-extrabold text-[#4f1891] leading-tight">
                ₹{price.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {qty === 0 ? (
                <button
                  type="button"
                  onClick={() => addToCart(product, weight)}
                  className="h-11 px-4 rounded-xl bg-[#4f1891] text-[#fff9dc] border-2 border-[#141210] shadow-[2px_3px_0_#141210] text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add</span>
                </button>
              ) : (
                <div className="h-11 px-2.5 rounded-xl bg-[#4f1891] text-white border-2 border-[#141210] flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Decrease ${product.name} quantity`}
                    onClick={() => updateQuantity(product.id, -1, weight)}
                    className="w-7 h-7 rounded-md bg-white/15 flex items-center justify-center"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-bold text-sm min-w-[1.2rem] text-center">
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase ${product.name} quantity`}
                    disabled={qty >= product.stockCount}
                    onClick={() => updateQuantity(product.id, 1, weight)}
                    className="w-7 h-7 rounded-md bg-white/15 flex items-center justify-center"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  if (qty === 0) addToCart(product, weight);
                  beginCheckout();
                }}
                className="h-11 px-4 rounded-xl bg-[#ffdf23] text-[#141210] border-2 border-[#141210] shadow-[2px_3px_0_#141210] text-xs font-extrabold inline-flex items-center gap-1"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Buy Now</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
