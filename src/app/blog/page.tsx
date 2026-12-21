import type { Metadata } from "next";
import { BlogView } from "@/components/sites/farminix/BlogView";

export const metadata: Metadata = {
  title: "Kitchen Journal & Blog — Farminix",
  description:
    "Guides on cooking fluffy rice, understanding Guntur spices, airtight storage, and our Andhra mill story.",
};

export default function BlogPage() {
  return <BlogView />;
}
