import type { Metadata } from "next";
import { CareersView } from "@/components/sites/farminix/CareersView";

export const metadata: Metadata = {
  title: "Careers — Farminix",
};

export default function CareersPage() {
  return <CareersView />;
}
