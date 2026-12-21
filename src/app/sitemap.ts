import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/lib/farminix/data";
import { slugifyProduct } from "@/lib/farminix/utils";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://farminix.in").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes = [
    { path: "", priority: 1, changeFrequency: "weekly" as const },
    { path: "/products", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/offers", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/about", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/essentials", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/recipes", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/blog", priority: 0.7, changeFrequency: "weekly" as const },
    { path: "/reach-out", priority: 0.6, changeFrequency: "monthly" as const },
    { path: "/queries", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/careers", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/manufacturer", priority: 0.4, changeFrequency: "yearly" as const },
    { path: "/privacy-policy", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/refund-policy", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/terms-and-conditions", priority: 0.3, changeFrequency: "yearly" as const },
  ];

  const productRoutes = PRODUCTS.filter((p) => p.enabled).map((p) => ({
    url: `${SITE_URL}/product/${slugifyProduct(p.name)}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [
    ...staticRoutes.map((r) => ({
      url: `${SITE_URL}${r.path}`,
      lastModified: now,
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    })),
    ...productRoutes,
  ];
}
