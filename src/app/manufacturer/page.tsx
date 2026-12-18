import type { Metadata } from "next";
import { ManufacturerView } from "@/components/sites/farminix/ManufacturerView";

export const metadata: Metadata = {
  title: "Manufacturer — Farminix",
};

export default function ManufacturerPage() {
  return <ManufacturerView />;
}
