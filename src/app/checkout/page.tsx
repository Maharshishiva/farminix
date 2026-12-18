import type { Metadata } from "next";
import { CheckoutView } from "@/components/sites/farminix/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout — Farminix",
};

export default function CheckoutPage() {
  return <CheckoutView />;
}
