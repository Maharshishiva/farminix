import type { Metadata } from "next";
import { AboutView } from "@/components/sites/farminix/AboutView";

export const metadata: Metadata = {
  title: "Our Story — Farminix",
};

export default function AboutPage() {
  return <AboutView />;
}
