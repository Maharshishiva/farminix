import type { Metadata } from "next";
import { ReachOutView } from "@/components/sites/farminix/ReachOutView";

export const metadata: Metadata = {
  title: "Reach Out to Us — Farminix",
};

export default function ReachOutToUsPage() {
  return <ReachOutView />;
}
