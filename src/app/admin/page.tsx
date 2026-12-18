import type { Metadata } from "next";
import { AdminView } from "@/components/sites/farminix/AdminView";

export const metadata: Metadata = {
  title: "Admin — Social Feeds Manager | Farminix",
  description:
    "Manage live Facebook, Instagram, Twitter / X, and YouTube social feed embeds for the Farminix storefront.",
};

export default function AdminPage() {
  return <AdminView />;
}
