import type { Product } from "@/types/farminix";

export function slugifyProduct(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function normalizeFilterKey(value: string): string {
  return value.toLowerCase().trim().replace(/[-\s]+/g, "").replace(/s$/, "");
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function getCategoryFallbackImage(category: string): string {
  switch (category) {
    case "Powders":
    case "Spices":
      return "/sites/farminix/cat_masala.jpg";
    case "Dry Fruits":
    case "Grocery":
      return "/sites/farminix/cat_dals.jpg";
    case "Oils":
      return "/sites/farminix/cat_oils.jpg";
    default:
      return "/sites/farminix/cat_household.jpg";
  }
}

export function getCategoryWheelImage(categoryId: string, explicitImage?: string): string {
  if (explicitImage) return explicitImage;
  const map: Record<string, string> = {
    powders: "/sites/farminix/cat_masala.jpg",
    spices: "/sites/farminix/cat_masala.jpg",
    "dry-fruits": "/sites/farminix/cat_snacks.jpg",
    grocery: "/sites/farminix/cat_dals.jpg",
    oils: "/sites/farminix/cat_oils.jpg",
    rice: "/sites/farminix/cat_rice.jpg",
    "rice-grains": "/sites/farminix/cat_rice.jpg",
    dals: "/sites/farminix/cat_dals.jpg",
    atta: "/sites/farminix/cat_atta.jpg",
    household: "/sites/farminix/cat_household.jpg",
    snacks: "/sites/farminix/cat_snacks.jpg",
    masala: "/sites/farminix/cat_masala.jpg",
  };
  return map[categoryId] || "/sites/farminix/cat_rice.jpg";
}

export function getWeightMultiplier(weight: string): number {
  const normalized = weight.toLowerCase();
  if (normalized.includes("5 kg")) return 4.5;
  if (normalized.includes("10 kg")) return 8.8;
  if (normalized.includes("2 kg")) return 1.95;
  if (normalized.includes("500 g")) return 0.55;
  if (normalized.includes("250 g")) return 0.3;
  return 1;
}

export function computePackPricing(product: Product, selectedWeight: string) {
  const weight = selectedWeight || product.weight;
  const ratio = getWeightMultiplier(weight) / getWeightMultiplier(product.weight);
  const price = Math.round(product.price * ratio * 100) / 100;
  const oldPrice = product.oldPrice
    ? Math.round(product.oldPrice * ratio * 100) / 100
    : undefined;
  const discountPercentage =
    product.discountPercentage > 0
      ? product.discountPercentage
      : oldPrice && oldPrice > price
        ? Math.round(((oldPrice - price) / oldPrice) * 100)
        : 0;
  const savings = oldPrice && oldPrice > price ? Math.round((oldPrice - price) * 100) / 100 : 0;

  return { weight, price, oldPrice, discountPercentage, savings };
}

export function parseHowToUseStep(stepText: string, index: number) {
  const cleaned = stepText.replace(/^(\d+[.)]\s*)+/, "").trim();
  const colonIdx = cleaned.indexOf(":");
  if (colonIdx > 0 && colonIdx < 35) {
    return {
      stepNum: index + 1,
      title: cleaned.slice(0, colonIdx).trim(),
      desc: cleaned.slice(colonIdx + 1).trim(),
    };
  }
  return {
    stepNum: index + 1,
    title: `Step ${index + 1}`,
    desc: cleaned,
  };
}

export function buildWhatsappUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : "";
}

export function getInstagramEmbedUrl(mediaUrl: string): string {
  try {
    const parsed = new URL(mediaUrl);
    if (!parsed.hostname.endsWith("instagram.com")) return "";
    if (!/^\/(p|reel|tv)\//.test(parsed.pathname)) return "";
    return `${parsed.origin}${parsed.pathname.replace(/\/$/, "")}/embed`;
  } catch {
    return "";
  }
}

export function isDirectVideoUrl(mediaUrl: string): boolean {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(mediaUrl);
}
