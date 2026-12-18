import type { Metadata } from "next";
import { PRODUCTS } from "@/lib/farminix/data";
import { slugifyProduct } from "@/lib/farminix/utils";
import { ProductDetailView } from "@/components/sites/farminix/ProductDetailView";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: slugifyProduct(p.name) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => slugifyProduct(p.name) === slug);
  return {
    title: product
      ? `${product.name} — Farminix Fresh Groceries`
      : "Product Not Found — Farminix",
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProductDetailView slug={slug} />;
}
