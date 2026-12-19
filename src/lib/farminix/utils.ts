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

export function toWebpAssetPath(assetPath: string): string {
  return assetPath.replace(
    /(\/sites\/farminix\/[^.?#]+)\.(?:png|jpe?g)(?=($|[?#]))/i,
    "$1.webp"
  );
}

export function getCategoryFallbackImage(category: string): string {
  switch (category) {
    case "Powders":
      return "/sites/farminix/pack-powders-duo.webp";
    case "Spices":
      return "/sites/farminix/pack-whole-spices.webp";
    case "Dry Fruits":
      return "/sites/farminix/pack-dry-fruits.webp";
    case "Grocery":
      return "/sites/farminix/pack-grocery-dal.webp";
    case "Oils":
      return "/sites/farminix/pack-groundnut-oil.webp";
    default:
      return "/sites/farminix/pack-rice-studio.webp";
  }
}

export function getCategoryWheelImage(categoryId: string, explicitImage?: string): string {
  if (explicitImage) return toWebpAssetPath(explicitImage);
  const map: Record<string, string> = {
    powders: "/sites/farminix/pack-powders-duo.webp",
    spices: "/sites/farminix/pack-whole-spices.webp",
    "dry-fruits": "/sites/farminix/pack-dry-fruits.webp",
    grocery: "/sites/farminix/pack-grocery-dal.webp",
    oils: "/sites/farminix/pack-groundnut-oil.webp",
    rice: "/sites/farminix/pack-rice-studio.webp",
    "rice-grains": "/sites/farminix/pack-rice-studio.webp",
    dals: "/sites/farminix/pack-grocery-dal.webp",
    atta: "/sites/farminix/cat_atta.webp",
    household: "/sites/farminix/cat_household.webp",
    snacks: "/sites/farminix/cat_snacks.webp",
    masala: "/sites/farminix/pack-chilly-powder.webp",
  };
  return map[categoryId] || "/sites/farminix/pack-rice-studio.webp";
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

export function normalizeSafeSocialHref(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    );
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
    return parsed.href;
  } catch {
    return "";
  }
}

export function getInstagramEmbedUrl(mediaUrl: string): string {
  const safeHref = normalizeSafeSocialHref(mediaUrl);
  if (!safeHref) return "";
  try {
    const parsed = new URL(safeHref);
    if (!parsed.hostname.endsWith("instagram.com")) return "";
    const cleanPath = parsed.pathname.replace(/\/$/, "");
    if (!cleanPath || cleanPath === "/") return "";
    return `${parsed.origin}${cleanPath}/embed`;
  } catch {
    return "";
  }
}

export function getFacebookEmbedUrl(mediaUrl: string): string {
  const safeHref = normalizeSafeSocialHref(mediaUrl);
  if (!safeHref) return "";
  try {
    const parsed = new URL(safeHref);
    const host = parsed.hostname.toLowerCase();
    if (!host.endsWith("facebook.com") && !host.endsWith("fb.watch")) {
      return "";
    }
    const lower = safeHref.toLowerCase();
    const encoded = encodeURIComponent(safeHref);
    if (
      lower.includes("/reel/") ||
      lower.includes("/videos/") ||
      lower.includes("/watch") ||
      host.endsWith("fb.watch")
    ) {
      return `https://www.facebook.com/plugins/video.php?href=${encoded}&show_text=false&width=360`;
    }
    if (
      lower.includes("/posts/") ||
      lower.includes("/permalink") ||
      lower.includes("story_fbid=") ||
      lower.includes("/photo") ||
      lower.includes("/share/p/")
    ) {
      return `https://www.facebook.com/plugins/post.php?href=${encoded}&show_text=true&width=360`;
    }
    return `https://www.facebook.com/plugins/page.php?href=${encoded}&tabs=timeline&width=340&height=430&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false`;
  } catch {
    return "";
  }
}

export function getTwitterEmbedUrl(mediaUrl: string): string {
  const safeHref = normalizeSafeSocialHref(mediaUrl);
  if (!safeHref) return "";
  try {
    const parsed = new URL(safeHref);
    const host = parsed.hostname.toLowerCase();
    if (
      !host.endsWith("twitter.com") &&
      !host.endsWith("x.com")
    ) {
      return "";
    }
    const match = parsed.pathname.match(/\/status\/(\d+)/);
    if (!match?.[1]) return "";
    return `https://platform.twitter.com/embed/Tweet.html?id=${match[1]}&theme=light`;
  } catch {
    return "";
  }
}

export function getYouTubeEmbedUrl(mediaUrl: string): string {
  const safeHref = normalizeSafeSocialHref(mediaUrl);
  if (!safeHref) return "";
  try {
    const parsed = new URL(safeHref);
    const host = parsed.hostname.toLowerCase();
    if (host.endsWith("youtu.be")) {
      const id = parsed.pathname.replace(/^\//, "").split("/")[0];
      return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : "";
    }
    if (!host.endsWith("youtube.com")) return "";
    if (parsed.pathname === "/watch") {
      const id = parsed.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : "";
    }
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (
      (parts[0] === "shorts" ||
        parts[0] === "live" ||
        parts[0] === "embed") &&
      parts[1]
    ) {
      return `https://www.youtube.com/embed/${encodeURIComponent(parts[1])}`;
    }
    if (parts[0] === "playlist") {
      const listId = parsed.searchParams.get("list");
      return listId
        ? `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listId)}`
        : "";
    }
    return "";
  } catch {
    return "";
  }
}

export function isDirectVideoUrl(mediaUrl: string): boolean {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(mediaUrl);
}
