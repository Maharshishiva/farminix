import type { Metadata } from "next";
import { OrdersView } from "@/components/sites/farminix/OrdersView";

export const metadata: Metadata = {
  title: "Order History — Farminix",
};

export default function OrdersPage() {
  return <OrdersView />;
}
