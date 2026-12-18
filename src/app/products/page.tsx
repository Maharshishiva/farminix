import { Suspense } from "react";
import type { Metadata } from "next";
import { ProductsView } from "@/components/sites/farminix/ProductsView";

export const metadata: Metadata = {
  title: "Our Collection — Farminix",
};

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-[#fcfaf7]" />}>
      <ProductsView />
    </Suspense>
  );
}
