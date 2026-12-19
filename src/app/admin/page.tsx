import type { Metadata } from "next";
import { AdminView } from "@/components/sites/farminix/AdminView";

export const metadata: Metadata = {
  title: "Farminix Admin — Store Management Console",
  description:
    "Manage Farminix orders, income, inventory, users, coupons, payments, delivery, enquiries, and storefront content.",
};

export default function AdminPage() {
  return <AdminView />;
}
