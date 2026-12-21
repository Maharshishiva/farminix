"use client";

import type { ReactNode } from "react";
import { Fragment, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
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
import "@/lib/farminix/pages.css";
import type { Product } from "@/types/farminix";
import { getProductCutout } from "@/lib/farminix/cutouts";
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
  className = "h-5 w-5 text-[#4f1891]",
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

function getDishRibbon(category: string): string[] {
  const cat = category.toLowerCase();
  if (cat.includes("rice")) {
    return ["STEAMED RICE", "VEG PULAO", "LEMON RICE", "DAL TADKA", "PONGAL", "FAMILY BIRYANI"];
  }
  if (cat.includes("oil")) {
    return ["CRISPY TADKA", "STIR-FRY", "DOSA ROAST", "PICKLES", "EVERYDAY CURRY"];
  }
  if (cat.includes("powder") || cat.includes("spice")) {
    return ["GUNTUR DAL", "CHICKEN CURRY", "SAMBAR", "PULAO MASALA", "GOLDEN MILK"];
  }
  if (cat.includes("dry fruit")) {
    return ["4 PM SNACK", "KHEER", "PAYASAM", "BREAKFAST BOWL", "FESTIVE SWEETS"];
  }
  return ["EVERYDAY MEALS", "FAMILY LUNCH", "HOMEMADE TADKA", "FESTIVE COOKING", "PURE INGREDIENTS"];
}

function DetailPanel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-3xl border-2 border-[#141210] bg-white p-6 shadow-[5px_6px_0_#141210] text-left">
      <h2 className="zoff-font-display text-2xl text-[#141210] mb-3">{title}</h2>
      {children}
    </section>
  );
}

function CatalogOnlyDetail({ product }: { product: Product }) {
  const router = useRouter();
  const fallback = getCategoryFallbackImage(product.category);
  const cutout = getProductCutout(product);
  const nutritionEntries = Object.entries(product.nutritionalInfo || {}).filter(
    ([, val]) => Boolean(val)
  );
  const reviews = (product.reviewsList || []).filter(
    (r) => r.enabled !== false && r.userName.trim() && r.comment.trim()
  );

  return (
    <div className="zpdp w-full bg-[#fbf7ee] text-[#141210] pb-16">
      <div className="border-b border-[#141210]/12 bg-[#f5efe4] py-3">
        <div className="store-container flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => router.push("/products")}
            className="inline-flex items-center gap-1.5 font-bold text-[#141210] hover:text-[#4f1891] cursor-pointer pr-3 border-r border-[#141210]/20"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Products</span>
          </button>
          <nav className="zoff-font-mono text-[11px] uppercase flex items-center gap-2 text-[#4a4640] overflow-x-auto whitespace-nowrap">
            <span>{product.category}</span>
            <span>/</span>
            <strong className="text-[#141210]">{product.name}</strong>
          </nav>
        </div>
      </div>

      <section className="store-container pt-8 sm:pt-12">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="relative aspect-square rounded-3xl border-[2.5px] border-[#4f1891] bg-[#f5efe4] shadow-[7px_8px_0_#370f6b] flex items-center justify-center p-8 overflow-hidden">
              <div
                className="w-[72%] aspect-square rounded-full bg-[#ffdf23] border-2 border-[#141210] absolute"
                aria-hidden="true"
              />
              <span className="absolute top-4 left-4 z-20 rounded-full border-2 border-[#141210] bg-[#ffdf23] px-3 py-1 zoff-font-mono text-[10px] font-bold uppercase tracking-[0.12em]">
                Upcoming
              </span>
              {cutout ? (
                <Image
                  src={cutout}
                  alt={product.name}
                  width={480}
                  height={640}
                  className="zpdp-float relative z-10 h-[78%] w-auto object-contain"
                />
              ) : (
                <FallbackImage
                  src={product.image}
                  fallbackSrc={fallback}
                  alt={product.name}
                  width={600}
                  height={600}
                  className="relative z-10 w-[78%] h-[78%] object-contain rounded-2xl"
                />
              )}
            </div>
          </div>

          <div className="lg:col-span-7 text-left space-y-5">
            <span className="store-eyebrow">
              Farminix · {product.category}
            </span>
            <h1 className="zoff-heading-yellow text-4xl sm:text-6xl">
              {product.name}.
            </h1>
            <p className="text-base text-[#3d3833] leading-relaxed max-w-xl">
              {product.description ||
                `${product.name} is part of our ${product.category} selection.`}
            </p>
            <div className="grid sm:grid-cols-3 gap-3 max-w-xl">
              <div className="rounded-2xl border-2 border-[#141210] bg-white p-3.5 shadow-[3px_4px_0_#141210]">
                <small className="zoff-font-mono text-[10px] uppercase tracking-wider text-[#4a4640] block">
                  Category
                </small>
                <strong className="text-sm font-bold text-[#141210]">
                  {product.category}
                </strong>
              </div>
              <div className="rounded-2xl border-2 border-[#141210] bg-white p-3.5 shadow-[3px_4px_0_#141210]">
                <small className="zoff-font-mono text-[10px] uppercase tracking-wider text-[#4a4640] block">
                  Pack &amp; price
                </small>
                <strong className="text-sm font-bold text-[#141210]">
                  {product.price > 0 && product.weight
                    ? `${product.weight} · ₹${product.price.toLocaleString("en-IN")}`
                    : "Being finalized"}
                </strong>
              </div>
              <div className="rounded-2xl border-2 border-[#141210] bg-[#ffdf23] p-3.5 shadow-[3px_4px_0_#141210]">
                <small className="zoff-font-mono text-[10px] uppercase tracking-wider text-[#141210]/75 block">
                  Availability
                </small>
                <strong className="text-sm font-bold text-[#141210]">
                  {product.inStock ? "In stock" : "Upcoming"}
                </strong>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/products" className="zh-btn">
                <span>Browse all products</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/reach-out#contact-form"
                className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-[#141210] bg-white font-bold text-sm text-[#141210] shadow-[3px_4px_0_#141210] hover:bg-[#ffdf23] transition-colors"
              >
                <span>Enquire for bulk</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="store-container mt-12 grid md:grid-cols-2 gap-5">
        {product.highlights.length > 0 && (
          <DetailPanel title="Why You’ll Love It">
            <ul className="space-y-2 text-sm text-[#3d3833]">
              {product.highlights.map((h) => (
                <li key={h.title} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#138a44] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#141210]">{h.title}: </strong>
                    {h.desc}
                  </span>
                </li>
              ))}
            </ul>
          </DetailPanel>
        )}
        {product.benefits.length > 0 && (
          <DetailPanel title="Benefits & Advantages">
            <ul className="space-y-2 text-sm text-[#3d3833]">
              {product.benefits.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <Leaf className="w-4 h-4 text-[#4f1891] shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </DetailPanel>
        )}
        {product.howToUse.length > 0 && (
          <DetailPanel title="How to Use / Preparation">
            <ol className="space-y-2 list-decimal pl-5 text-sm text-[#3d3833]">
              {product.howToUse.map((step, i) => (
                <li key={`${i}-${step}`}>{step}</li>
              ))}
            </ol>
          </DetailPanel>
        )}
        {product.storageInstructions && (
          <DetailPanel title="Storage Instructions">
            <p className="text-sm text-[#3d3833] leading-relaxed">
              {product.storageInstructions}
            </p>
          </DetailPanel>
        )}
        {nutritionEntries.length > 0 && (
          <DetailPanel title="Nutritional Information">
            <dl className="grid grid-cols-2 gap-2 text-sm">
              {nutritionEntries.map(([k, val]) => (
                <div key={k} className="rounded-xl bg-[#f5efe4] p-2.5">
                  <dt className="zoff-font-mono text-[10px] uppercase text-[#4a4640]">
                    {k}
                  </dt>
                  <dd className="font-bold text-[#141210]">{val}</dd>
                </div>
              ))}
            </dl>
          </DetailPanel>
        )}
      </div>

      {reviews.length > 0 && (
        <div className="store-container mt-10">
          <ReviewMarquee reviews={reviews} />
        </div>
      )}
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
    <ProductDetailInner key={product?.id || "not-found"} product={product} />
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

  const [selectedWeight, setSelectedWeight] = useState(product?.weight || "");
  const [activeIdx, setActiveIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [openMeta, setOpenMeta] = useState<string | null>("storage");
  const [familySize, setFamilySize] = useState<2 | 4 | 6>(4);
  const [freq, setFreq] = useState<"daily" | "often">("daily");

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
        <div className="w-20 h-20 bg-[#ffdf23] border-2 border-[#141210] shadow-[4px_5px_0_#141210] rounded-full flex items-center justify-center mb-4 text-3xl">
          🛒
        </div>
        <h1 className="zoff-font-display text-3xl text-[#141210]">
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
  const heroCutout = getProductCutout(product);
  const gallery = [product.image, ...(product.galleryImages || [])].filter(
    Boolean
  );
  const safeIdx = activeIdx % Math.max(1, gallery.length);
  const activeIsCutout = safeIdx === 0 && Boolean(heroCutout);
  const activeSrc = activeIsCutout
    ? heroCutout || product.image
    : gallery[safeIdx] || product.image;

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
  const related = allProducts
    .filter(
      (p) => p.id !== product.id && p.category === product.category && p.price > 0
    )
    .slice(0, 2);
  const bundleTotal =
    price + related.reduce((sum, item) => sum + item.price, 0);
  const recentProducts = recentIds
    .filter((id) => id !== product.id)
    .slice(0, 6)
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const unitWeightGrams = weight.toLowerCase().includes("kg")
    ? parseFloat(weight) * 1000
    : parseFloat(weight) || 1000;
  const unitPrice = (price / Math.max(1, unitWeightGrams / 100)).toFixed(2);
  const dishRibbon = getDishRibbon(product.category);

  // Dynamic household estimator (60g uncooked rice/person/meal, adjusted for frequency)
  const mealsPerDay = freq === "daily" ? 1.5 : 0.75;
  const gramsPerDay =
    product.category.toLowerCase().includes("rice")
      ? familySize * 60 * mealsPerDay
      : familySize * 15 * mealsPerDay;
  const estDays = Math.max(5, Math.round(unitWeightGrams / Math.max(1, gramsPerDay)));
  const estWeeks = Math.max(1, Math.round(estDays / 7));

  return (
    <div className="zpdp store-product-detail w-full text-[#141210] pb-24 lg:pb-16">
      {/* Breadcrumb Strip */}
      <div className="border-b border-[#141210]/12 bg-[#f5efe4] py-3">
        <div className="store-container flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => router.push("/products")}
            className="inline-flex items-center gap-1.5 font-bold text-[#141210] hover:text-[#4f1891] transition-colors cursor-pointer shrink-0 pr-3 border-r border-[#141210]/20"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Shop</span>
          </button>
          <nav className="zoff-font-mono text-[11px] uppercase flex items-center gap-2 text-[#4a4640] overflow-x-auto whitespace-nowrap">
            <Link href="/" className="hover:text-[#4f1891]">
              Home
            </Link>
            <span>/</span>
            <Link
              href={`/products?category=${encodeURIComponent(product.category)}`}
              className="hover:text-[#4f1891]"
            >
              {product.category}
            </Link>
            <span>/</span>
            <span className="text-[#141210] font-bold truncate max-w-[180px] sm:max-w-[320px]">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      {/* 2-Column Hero & Buy Box (Zoff Sabji Masala PDP parity) */}
      <div className="store-container pt-6 sm:pt-10 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Sticky Gallery */}
          <div className="lg:col-span-6 flex flex-col sm:flex-row gap-3.5 lg:sticky lg:top-24">
            <div className="flex sm:flex-col items-center gap-2.5 overflow-x-auto order-2 sm:order-1">
              {gallery.map((imgUrl, idx) => {
                const isActive = safeIdx === idx;
                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-2 bg-[#f5efe4] p-1.5 transition-all cursor-pointer shrink-0 overflow-hidden ${
                      isActive
                        ? "border-[#4f1891] shadow-[2px_3px_0_#4f1891]"
                        : "border-[#141210]/20 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <FallbackImage
                      src={idx === 0 && heroCutout ? heroCutout : imgUrl}
                      fallbackSrc={getCategoryFallbackImage(product.category)}
                      alt={`${product.name} view ${idx + 1}`}
                      width={160}
                      height={160}
                      className="w-full h-full object-contain"
                    />
                  </button>
                );
              })}
            </div>

            <div className="order-1 sm:order-2 flex-1 relative w-full aspect-square bg-[#f5efe4] rounded-3xl border-[2.5px] border-[#4f1891] shadow-[7px_8px_0_#370f6b] overflow-hidden flex items-center justify-center p-6 sm:p-10 group">
              {activeIsCutout && (
                <div
                  className="pointer-events-none absolute w-[68%] aspect-square rounded-full bg-[#ffdf23]/55"
                  aria-hidden="true"
                />
              )}

              <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10 max-w-[78%]">
                {product.badges.slice(0, 2).map((badge) => (
                  <span
                    key={badge}
                    className="bg-[#141210] text-[#fff9dc] zoff-font-mono text-[10px] font-bold uppercase tracking-[0.08em] px-2.5 py-1 rounded-md"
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
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white border-2 border-[#141210] shadow-[2px_3px_0_#141210] flex items-center justify-center text-[#5b5046] hover:text-[#4f1891] transition-transform hover:scale-105 cursor-pointer z-10"
                title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
              >
                <Heart
                  className={`w-5 h-5 ${
                    isWishlisted ? "fill-[#4f1891] text-[#4f1891]" : ""
                  }`}
                />
              </button>

              {activeIsCutout ? (
                <Image
                  src={activeSrc}
                  alt={product.name}
                  width={460}
                  height={783}
                  priority
                  className="zpdp-float relative z-10 h-[86%] w-auto object-contain"
                />
              ) : (
                <FallbackImage
                  src={activeSrc}
                  fallbackSrc={getCategoryFallbackImage(product.category)}
                  alt={product.name}
                  width={1024}
                  height={1024}
                  className="relative z-10 w-full h-full object-contain rounded-xl transition-transform duration-500 group-hover:scale-105"
                />
              )}

              {gallery.length > 1 && (
                <div className="absolute bottom-4 left-4 flex items-center gap-2 z-10">
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setActiveIdx((prev) => (prev - 1 + gallery.length) % gallery.length)
                    }
                    className="w-9 h-9 rounded-full bg-white border-2 border-[#141210] shadow-[2px_2px_0_#141210] flex items-center justify-center hover:bg-[#ffdf23] cursor-pointer"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setActiveIdx((prev) => (prev + 1) % gallery.length)
                    }
                    className="w-9 h-9 rounded-full bg-white border-2 border-[#141210] shadow-[2px_2px_0_#141210] flex items-center justify-center hover:bg-[#ffdf23] cursor-pointer"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Buy Box */}
          <div className="store-product-intro lg:col-span-6 flex flex-col text-left space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
                <span className="store-eyebrow">
                  {product.brand} • {product.category}
                </span>
                {product.reviewsList.length > 0 && (
                  <a
                    href="#pdp-reviews"
                    className="zoff-font-mono text-xs font-bold text-[#141210] flex items-center gap-1 underline underline-offset-4"
                  >
                    <span className="text-[#d97706]">★★★★★</span>
                    {product.reviewsList.length} reviews
                  </a>
                )}
              </div>
              <h1 className="zoff-heading-yellow text-[32px] sm:text-5xl">
                {product.name}.
              </h1>
            </div>

            {product.description && (
              <p className="text-sm sm:text-base text-[#3d3833] leading-relaxed">
                {product.description}
              </p>
            )}

            <div className="bg-white border-2 border-[#141210] rounded-2xl p-4 sm:p-5 shadow-[4px_5px_0_#141210] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="zoff-font-display text-3xl sm:text-4xl text-[#4f1891]">
                    ₹{price.toLocaleString("en-IN")}
                  </span>
                  {oldPrice && oldPrice > price && (
                    <span className="text-base font-bold text-[#7c7166] line-through">
                      ₹{oldPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                  {discountPercentage > 0 && (
                    <span className="bg-[#d2f5df] text-[#173f26] border border-[#141210] zoff-font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                      {savings > 0 ? `Save ₹${savings.toLocaleString("en-IN")} · ` : ""}
                      {discountPercentage}% off
                    </span>
                  )}
                </div>
                <div className="zoff-font-mono text-[11px] text-[#4a4640] mt-1.5">
                  MRP incl. of taxes · ₹{unitPrice}/100g
                </div>
              </div>

              <div>
                {product.inStock ? (
                  <span className="inline-flex items-center gap-1.5 bg-[#dff1dc] text-[#166534] border-2 border-[#141210] px-3 py-1.5 rounded-full zoff-font-mono text-[11px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>In Stock ({product.stockCount})</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 border border-red-300 px-3 py-1.5 rounded-full text-xs font-bold">
                    Out of Stock
                  </span>
                )}
              </div>
            </div>

            {product.weightOptions.length > 0 && (
              <div>
                <span className="zoff-font-mono text-[11px] font-bold text-[#141210] uppercase tracking-wider block mb-2.5">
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
                        className={`relative px-5 py-3 text-left rounded-xl border-2 transition-all cursor-pointer flex flex-col gap-0.5 min-w-[130px] ${
                          isSelected
                            ? "border-[#141210] bg-[#ffdf23] shadow-[3px_4px_0_#141210]"
                            : "border-[#141210]/25 bg-white hover:border-[#141210]"
                        }`}
                      >
                        <span className="text-[9px] zoff-font-mono font-bold uppercase bg-[#4f1891] text-white px-2 py-0.5 rounded-full self-start mb-1">
                          FAMILY PACK
                        </span>
                        <span className="font-extrabold text-sm">{opt}</span>
                        <div className="flex items-baseline gap-1.5 text-xs font-bold text-[#3d3833]">
                          <span>₹{optPrice.price.toLocaleString("en-IN")}</span>
                          {optPrice.oldPrice && optPrice.oldPrice > optPrice.price && (
                            <span className="line-through text-[#6b645c] text-[10px]">
                              ₹{optPrice.oldPrice.toLocaleString("en-IN")}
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
                      className="w-full h-14 px-6 rounded-xl border-2 border-[#141210] bg-[#4f1891] text-[#fff9dc] font-bold text-sm shadow-[4px_5px_0_#141210] hover:bg-[#370f6b] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-5 h-5" />
                      <span>Add to bag · ₹{price.toLocaleString("en-IN")}</span>
                    </button>
                  ) : (
                    <div className="h-14 px-5 rounded-xl border-2 border-[#141210] bg-[#4f1891] text-white shadow-[4px_5px_0_#141210] flex items-center justify-between">
                      <span className="font-bold text-sm">In Cart</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          aria-label={`Decrease ${product.name} quantity`}
                          onClick={() => updateQuantity(product.id, -1, weight)}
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
                  className="h-14 px-7 rounded-xl border-2 border-[#141210] bg-[#141210] text-[#ffdf23] font-bold text-sm shadow-[4px_5px_0_#4f1891] hover:bg-[#240c42] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Buy now</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { title: "26 Kg Moisture-Lock", sub: "Heavy-duty woven sack" },
                { title: "FSSAI Traceable", sub: "Lic 20126142000933" },
                { title: "Zero Chemical Polish", sub: "100% quality milled" },
              ].map((badge) => (
                <div
                  key={badge.title}
                  className="bg-[#ffdf23]/30 border-2 border-[#141210] rounded-xl p-3 shadow-[2px_3px_0_#141210]"
                >
                  <strong className="block text-xs font-extrabold text-[#141210]">
                    {badge.title}
                  </strong>
                  <span className="block text-[11px] font-medium text-[#3d3833] mt-0.5">
                    {badge.sub}
                  </span>
                </div>
              ))}
            </div>

            {/* Compact Buy-box Accordions (matching Zoff PDP right rail) */}
            <div className="border-t-2 border-[#141210]/15 divide-y divide-[#141210]/15">
              {[
                {
                  id: "storage",
                  label: "Storage instructions",
                  body: product.storageInstructions,
                },
                {
                  id: "ingredients",
                  label: "Ingredients & composition",
                  body: product.ingredients.join(", "),
                },
                {
                  id: "delivery",
                  label: "Delivery & returns",
                  body: "Free delivery within 10 km of Gorantla, Guntur. Returns or replacements accepted for damaged or incorrect bags within our refund policy window.",
                },
              ]
                .filter((x) => Boolean(x.body))
                .map((row) => {
                  const isOpen = openMeta === row.id;
                  return (
                    <div
                      key={row.id}
                      data-open={isOpen ? "true" : "false"}
                      className="zp-acc-item"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenMeta(isOpen ? null : row.id)}
                        className="w-full py-3.5 flex items-center justify-between text-left text-sm font-bold text-[#141210] cursor-pointer"
                      >
                        <span>{row.label}</span>
                        <Plus
                          size={16}
                          className={`transition-transform duration-300 ${
                            isOpen ? "rotate-45 text-[#4f1891]" : ""
                          }`}
                        />
                      </button>
                      <div className="zp-acc-panel">
                        <div>
                          <p className="pb-3.5 text-sm text-[#4a4640] leading-relaxed">
                            {row.body}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </div>

      {/* Yellow Dish Marquee (Zoff PDP signature) */}
      <div
        className="overflow-hidden bg-[#ffdf23] text-[#141210] border-y-2 border-[#141210] py-3 select-none"
        aria-hidden="true"
      >
        <div className="usp-marquee__track">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="flex items-center gap-8 pr-8 whitespace-nowrap zoff-font-display text-lg tracking-[0.02em]"
            >
              {dishRibbon.map((d) => (
                <span key={`${dup}-${d}`} className="inline-flex items-center gap-8">
                  <span>{d}</span>
                  <span className="text-[#4f1891]">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Sky-Blue Highlights Band (Zoff "What does it taste like?" band) */}
      {highlights.length > 0 && (
        <section className="bg-[#53c4f3] border-b-2 border-[#141210] py-12 sm:py-16">
          <div className="store-container">
            <div className="mb-8 text-left">
              <span className="zoff-font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#173f89]">
                What&apos;s inside the bag
              </span>
              <h2
                className="zoff-font-display text-3xl sm:text-5xl text-[#fff9dc] mt-1"
                style={{
                  WebkitTextStroke: "0.016em #173f89",
                  paintOrder: "stroke fill",
                  textShadow: "0.04em 0.05em 0 #173f89",
                }}
              >
                Why You&apos;ll Love It.
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {highlights.map((h, idx) => {
                const fills = ["#fff9dc", "#ffffff", "#d2f5df", "#e4d5ff"];
                return (
                  <div
                    key={h.title}
                    className="zp-sticker p-5 rounded-2xl flex flex-col gap-3 text-left"
                    style={{ backgroundColor: fills[idx % fills.length] }}
                  >
                    <div className="w-10 h-10 rounded-xl bg-white border-2 border-[#141210] flex items-center justify-center">
                      <HighlightIcon name={h.icon} />
                    </div>
                    <h3 className="zoff-font-display text-xl text-[#141210]">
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

      {/* Dark Receipt Card: Verified Pack Record (Zoff "We tested it. Here's the receipt.") */}
      {(specs.length > 0 ||
        Object.values(product.nutritionalInfo).some(Boolean)) && (
        <section className="bg-[#f5efe4] border-b-2 border-[#141210] py-12 sm:py-16">
          <div className="store-container max-w-5xl mx-auto">
            <div className="text-center mb-8">
              <span className="zoff-font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#4f1891]">
                Verified Pack Record
              </span>
              <h2 className="zh-retro mt-1">
                We checked it. <em>Here&apos;s the receipt.</em>
              </h2>
            </div>

            <div className="zpdp-receipt rounded-3xl p-6 sm:p-10 text-left">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {specs.length > 0 && (
                  <div className="lg:col-span-7">
                    <h3 className="zoff-font-mono text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-2 text-[#ffdf23]">
                      <Info className="w-4 h-4" />
                      <span>Product Specifications</span>
                    </h3>
                    <div className="divide-y divide-dashed divide-white/20 text-xs sm:text-sm">
                      {specs.map((s) => (
                        <div
                          key={s.label}
                          className="py-2.5 grid grid-cols-1 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1.8fr)] gap-1 sm:gap-4"
                        >
                          <span className="text-white/70">{s.label}</span>
                          <span className="font-bold text-[#fff9dc] sm:text-right break-words">
                            {s.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="lg:col-span-5 space-y-5">
                  {Object.values(product.nutritionalInfo).some(Boolean) && (
                    <div className="bg-white/8 border border-white/15 rounded-2xl p-4">
                      <h3 className="zoff-font-mono text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2 text-[#ffdf23]">
                        <Activity className="w-4 h-4" />
                        <span>
                          Nutrition
                          {product.nutritionBasis ? ` (${product.nutritionBasis})` : ""}
                        </span>
                      </h3>
                      <div className="grid grid-cols-2 gap-2.5">
                        {Object.entries(product.nutritionalInfo)
                          .filter(([, v]) => Boolean(v))
                          .map(([k, v]) => (
                            <div
                              key={k}
                              className="p-2.5 bg-white/8 rounded-xl border border-white/15"
                            >
                              <div className="zoff-font-mono text-[10px] font-bold text-[#ffdf23]/90 uppercase">
                                {k}
                              </div>
                              <div className="text-xs font-bold text-[#fff9dc] mt-0.5 break-words">
                                {v}
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                  {product.ingredients.length > 0 && (
                    <div className="bg-[#ffdf23] text-[#141210] rounded-2xl p-4 border-2 border-[#141210]">
                      <h3 className="zoff-font-mono text-[10.5px] font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <Leaf className="w-4 h-4 text-[#173f26]" />
                        <span>Ingredients</span>
                      </h3>
                      <p className="text-sm font-bold leading-snug">
                        {product.ingredients.join(", ")}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Mint-Green Purity & Preparation Band */}
      {(benefits.length > 0 || howToUse.length > 0) && (
        <section className="bg-[#7ae8ca] border-b-2 border-[#141210] py-12 sm:py-16">
          <div className="store-container space-y-10 text-left">
            {benefits.length > 0 && (
              <div>
                <p className="zoff-font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#005344]">
                  Everyday quality
                </p>
                <h2 className="zoff-font-display text-3xl sm:text-5xl text-[#141210] mt-1 mb-6">
                  Purity you can taste.
                </h2>
                <ul className="grid sm:grid-cols-2 gap-3.5">
                  {benefits.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-3 bg-[#fbf7ee] p-4 rounded-2xl border-2 border-[#141210] shadow-[4px_5px_0_#141210] text-sm font-medium text-[#141210]"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#138a44] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {howToUse.length > 0 && (
              <div>
                <p className="zoff-font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#005344]">
                  Kitchen guide
                </p>
                <h2 className="zoff-font-display text-3xl sm:text-4xl text-[#141210] mt-1 mb-6">
                  How to cook it best.
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                  {howToUse.map((stepText, i) => {
                    const parsed = parseHowToUseStep(stepText, i);
                    const icons = [Flame, Utensils, Timer];
                    const StepIcon = icons[i % icons.length];
                    return (
                      <div
                        key={parsed.stepNum}
                        className="p-5 bg-white border-2 border-[#141210] shadow-[4px_5px_0_#141210] rounded-2xl flex flex-col gap-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-1 rounded-full bg-[#ffdf23] border-2 border-[#141210] zoff-font-mono font-bold text-[11px]">
                            Method 0{parsed.stepNum}
                          </span>
                          <StepIcon className="w-5 h-5 text-[#4f1891]" />
                        </div>
                        <h3 className="zoff-font-display text-xl text-[#141210]">
                          {parsed.title}
                        </h3>
                        <p className="text-sm text-[#3d3833] leading-relaxed">
                          {parsed.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Purple Interactive Usage Calculator (Zoff "How long will it last?") */}
      <section className="bg-[#4f1891] border-b-2 border-[#141210] py-12 sm:py-16 text-[#fff9dc]">
        <div className="store-container max-w-5xl mx-auto grid md:grid-cols-[1.05fr_0.95fr] gap-8 items-center text-left">
          <div className="space-y-3">
            <span className="inline-flex items-center rounded-full bg-[#ffdf23] text-[#141210] border-2 border-[#141210] px-3 py-1 zoff-font-mono text-[10.5px] font-bold uppercase tracking-wider">
              Pantry planner
            </span>
            <h2 className="zoff-heading-cream text-3xl sm:text-5xl">
              How long will a{" "}
              <span className="text-[#ffdf23]">{weight}</span> pack last?
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              Quick estimate based on standard home portions — adjust your
              household size and cooking frequency.
            </p>
          </div>

          <div className="rounded-3xl border-2 border-[#141210] bg-[#fbf7ee] text-[#141210] p-6 shadow-[6px_7px_0_#240c42] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="zoff-font-mono text-[11px] font-bold uppercase tracking-wider text-[#4a4640]">
                People at home
              </span>
              <div className="flex gap-2">
                {([2, 4, 6] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setFamilySize(n)}
                    className={`px-3.5 py-1.5 rounded-full border-2 text-xs font-bold cursor-pointer ${
                      familySize === n
                        ? "bg-[#4f1891] border-[#141210] text-[#fff9dc]"
                        : "bg-white border-[#141210]/25 text-[#141210]"
                    }`}
                  >
                    {n === 6 ? "5–6+" : n}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="zoff-font-mono text-[11px] font-bold uppercase tracking-wider text-[#4a4640]">
                Cook frequency
              </span>
              <div className="flex gap-2">
                {[
                  { id: "daily" as const, label: "Daily" },
                  { id: "often" as const, label: "4–5× / wk" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFreq(opt.id)}
                    className={`px-3.5 py-1.5 rounded-full border-2 text-xs font-bold cursor-pointer ${
                      freq === opt.id
                        ? "bg-[#ffdf23] border-[#141210] text-[#141210]"
                        : "bg-white border-[#141210]/25 text-[#141210]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#4f1891] text-[#fff9dc] p-4 border-2 border-[#141210] flex items-center justify-between gap-4">
              <div>
                <span className="zoff-font-mono text-[10px] uppercase tracking-[0.14em] text-[#ffdf23] block">
                  Estimated supply
                </span>
                <strong className="zoff-font-display text-3xl sm:text-4xl">
                  ~{estDays} days
                </strong>
                <span className="block text-xs text-white/80">
                  About {estWeeks} {estWeeks === 1 ? "week" : "weeks"} of family meals
                </span>
              </div>
              {product.inStock && (
                <button
                  type="button"
                  onClick={() => {
                    addToCart(product, weight);
                    setIsCartOpen(true);
                  }}
                  className="shrink-0 rounded-xl border-2 border-[#141210] bg-[#ffdf23] px-4 py-2.5 text-xs font-bold text-[#141210] shadow-[3px_3px_0_#141210] hover:bg-white cursor-pointer"
                >
                  Add {weight}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="store-container pt-12 space-y-12">
        {related.length > 0 && (
          <div className="p-6 sm:p-8 bg-[#ffdf23] text-[#141210] border-2 border-[#141210] rounded-3xl text-left shadow-[6px_7px_0_#141210]">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <span className="zoff-font-mono text-[10px] font-bold text-white uppercase tracking-widest bg-[#4f1891] px-2.5 py-1 rounded-full">
                  Bundle Deal
                </span>
                <h2 className="zoff-font-display text-2xl sm:text-3xl mt-3">
                  Good together in your kitchen.
                </h2>
                <div className="flex items-center gap-3 mt-4 flex-wrap">
                  <div className="flex items-center gap-2 bg-white p-2 rounded-xl border-2 border-[#141210]">
                    <FallbackImage
                      src={product.image}
                      fallbackSrc={getCategoryFallbackImage(product.category)}
                      alt={product.name}
                      width={80}
                      height={80}
                      className="w-10 h-10 object-contain rounded-lg"
                    />
                    <span className="text-xs font-bold truncate max-w-[140px]">
                      {product.name}
                    </span>
                  </div>
                  {related.map((item) => (
                    <Fragment key={item.id}>
                      <span className="text-lg font-black">+</span>
                      <div className="flex items-center gap-2 bg-white p-2 rounded-xl border-2 border-[#141210]">
                        <FallbackImage
                          src={item.image}
                          fallbackSrc={getCategoryFallbackImage(item.category)}
                          alt={item.name}
                          width={80}
                          height={80}
                          className="w-10 h-10 object-contain rounded-lg"
                        />
                        <span className="text-xs font-bold truncate max-w-[140px]">
                          {item.name}
                        </span>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>
              <div className="flex flex-col items-center md:items-end gap-2 shrink-0 w-full md:w-auto">
                <div className="zoff-font-display text-3xl text-[#4f1891]">
                  ₹{bundleTotal.toLocaleString("en-IN")}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(product, weight);
                    related.forEach((item) => addToCart(item, item.weight));
                    setIsCartOpen(true);
                  }}
                  className="zh-btn cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add Bundle</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <div id="pdp-reviews" className="scroll-mt-24">
          <ReviewMarquee reviews={product.reviewsList} />
        </div>

        {faqs.length > 0 && (
          <div className="pt-2 text-left">
            <div className="mb-6">
              <span className="store-eyebrow mb-2">Got Questions?</span>
              <h2 className="zoff-heading-warm text-3xl sm:text-4xl mt-2">
                A few things to know.
              </h2>
            </div>
            <div className="space-y-3 max-w-4xl">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.question}
                    data-open={isOpen ? "true" : "false"}
                    className="zp-acc-item border-2 border-[#141210] rounded-2xl overflow-hidden bg-white shadow-[4px_5px_0_#141210]"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-[#141210] cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <span
                        className={`w-7 h-7 rounded-full border-2 border-[#141210] flex items-center justify-center shrink-0 transition-transform duration-300 ${
                          isOpen ? "rotate-45 bg-[#ffdf23]" : "bg-[#fbf7ee]"
                        }`}
                      >
                        <Plus size={14} />
                      </span>
                    </button>
                    <div className="zp-acc-panel">
                      <div>
                        <p className="px-5 pb-4 text-sm text-[#3d3833] leading-relaxed border-t border-dashed border-[#141210]/15 pt-3">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {recentProducts.length > 0 && (
          <div className="pt-6 border-t border-[#141210]/15 text-left">
            <div className="mb-6">
              <span className="store-eyebrow mb-2">Browsing History</span>
              <h2 className="zoff-font-display text-2xl sm:text-3xl text-[#141210] mt-1">
                Recently Viewed
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {recentProducts.map((item) => {
                const c = getProductCutout(item);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      router.push(`/product/${slugifyProduct(item.name)}`)
                    }
                    className="bg-white rounded-2xl p-3 border-2 border-[#141210] shadow-[3px_4px_0_#141210] hover:-translate-y-0.5 flex flex-col items-center gap-2 cursor-pointer transition-all"
                  >
                    <div className="w-full aspect-square bg-[#f5efe4] rounded-xl overflow-hidden p-2 flex items-center justify-center">
                      <FallbackImage
                        src={c || item.image}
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
                        ₹{item.price.toLocaleString("en-IN")}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Sticky Bottom Buy Bar */}
      {product.inStock && (
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t-2 border-[#141210] bg-[#fbf7ee] px-3.5 pt-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] shadow-[0_-8px_20px_-10px_rgba(20,18,16,0.2)]">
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
