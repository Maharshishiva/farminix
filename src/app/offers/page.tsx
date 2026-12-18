import type { Metadata } from "next";
import { OffersView } from "@/components/sites/farminix/OffersView";

export const metadata: Metadata = {
  title: "Special Offers — Farminix",
};

export default function OffersPage() {
  return <OffersView />;
}
