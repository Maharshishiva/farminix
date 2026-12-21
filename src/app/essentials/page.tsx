import type { Metadata } from "next";
import { EssentialsView } from "@/components/sites/farminix/EssentialsView";

export const metadata: Metadata = {
  title: "Essentials & Daily Rituals — Farminix",
  description:
    "Simple, honest pantry habits built on pure Guntur staples — turmeric, unpolished dal, dry fruits, and cold-pressed groundnut oil.",
};

export default function EssentialsPage() {
  return <EssentialsView />;
}
