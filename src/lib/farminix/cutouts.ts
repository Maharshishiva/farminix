import type { Product } from "@/types/farminix";

export const CUTOUT_IMAGES = {
  rice: "/sites/farminix/cutout-rice.webp",
  chilly: "/sites/farminix/cutout-chilly.webp",
  turmeric: "/sites/farminix/cutout-turmeric.webp",
  wholeSpices: "/sites/farminix/cutout-whole-spices.webp",
  dal: "/sites/farminix/cutout-dal.webp",
  dryFruits: "/sites/farminix/cutout-dry-fruits.webp",
  oil: "/sites/farminix/cutout-oil.webp",
} as const;

/**
 * Returns a clean transparent-background standing cutout WebP for a product
 * when one exists, falling back to null so callers can keep the regular image.
 */
export function getProductCutout(
  product: Pick<Product, "id" | "name" | "category">
): string | null {
  const hay = `${product.id} ${product.name} ${product.category}`.toLowerCase();

  if (product.id === "r1" || hay.includes("family choice") || hay.includes("rice")) {
    return CUTOUT_IMAGES.rice;
  }
  if (hay.includes("chilly") || hay.includes("chilli")) {
    return CUTOUT_IMAGES.chilly;
  }
  if (hay.includes("turmeric") || hay.includes("haldi")) {
    return CUTOUT_IMAGES.turmeric;
  }
  if (hay.includes("groundnut oil") || hay.includes("oils") || hay.includes("oil")) {
    return CUTOUT_IMAGES.oil;
  }
  if (hay.includes("dal") || hay.includes("pulse")) {
    return CUTOUT_IMAGES.dal;
  }
  if (
    hay.includes("dry fruit") ||
    hay.includes("cashew") ||
    hay.includes("almond") ||
    hay.includes("kishmish") ||
    hay.includes("pistachio") ||
    hay.includes("peanut")
  ) {
    return CUTOUT_IMAGES.dryFruits;
  }
  if (
    hay.includes("whole spice") ||
    hay.includes("clove") ||
    hay.includes("cumin") ||
    hay.includes("cardamom")
  ) {
    return CUTOUT_IMAGES.wholeSpices;
  }

  return null;
}
