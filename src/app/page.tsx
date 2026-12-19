import type { Metadata } from "next";
import { HomePageView } from "@/components/sites/farminix/HomePageView";

export const metadata: Metadata = {
  title: "Farminix — From Farm to Family",
};

export default function HomePage() {
  return <HomePageView />;
}
