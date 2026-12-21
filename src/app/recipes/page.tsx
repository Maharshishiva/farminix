import type { Metadata } from "next";
import { RecipesView } from "@/components/sites/farminix/RecipesView";

export const metadata: Metadata = {
  title: "Recipes — Farminix Kitchen",
  description:
    "Everyday Indian recipes made with Farminix Family Choice Rice, Guntur Red Chilly Powder, Turmeric, and whole spices.",
};

export default function RecipesPage() {
  return <RecipesView />;
}
