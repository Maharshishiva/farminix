"use client";

import type { ReactNode } from "react";
import { DEFAULT_SECTION_ORDER } from "@/lib/farminix/siteConfigTypes";
import { BrandPromiseSection } from "./BrandPromiseSection";
import { CategoryWheel } from "./CategoryWheel";
import { ChefRecipesSection } from "./ChefRecipesSection";
import { FarmProcessSection } from "./FarmProcessSection";
import { FeaturedOffer } from "./FeaturedOffer";
import { GunturStorySection } from "./GunturStorySection";
import { HeroCarousel } from "./HeroCarousel";
import { KitchenNotesSection } from "./KitchenNotesSection";
import { PantryRitualsSection } from "./PantryRitualsSection";
import { PantrySpotlightSection } from "./PantrySpotlightSection";
import { PopularProducts } from "./PopularProducts";
import { RiceReviews } from "./RiceReviews";
import { SocialBlog } from "./SocialBlog";
import { useStore } from "./StoreContext";

const SECTION_RENDERERS: Record<string, () => ReactNode> = {
  hero: () => <HeroCarousel />,
  categorySection: () => <CategoryWheel />,
  popularProducts: () => <PopularProducts />,
  featuredOffer: () => <FeaturedOffer />,
  farmProcess: () => <FarmProcessSection />,
  pantrySpotlight: () => <PantrySpotlightSection />,
  chefRecipes: () => <ChefRecipesSection />,
  pantryRituals: () => <PantryRitualsSection />,
  riceReviews: () => <RiceReviews />,
  brandPromise: () => <BrandPromiseSection />,
  gunturStory: () => <GunturStorySection />,
  kitchenNotes: () => <KitchenNotesSection />,
  socialFeeds: () => <SocialBlog />,
};

export function HomePageView() {
  const { siteConfig } = useStore();
  // Always honor Zoff's exact full-page section sequence while respecting admin enabled/disabled toggles
  const enabledMap = new Map(
    (siteConfig.sectionOrder || []).map((s) => [s.id, s.enabled])
  );

  return (
    <>
      {DEFAULT_SECTION_ORDER.map((section) => {
        const isEnabled = enabledMap.has(section.id)
          ? enabledMap.get(section.id)
          : section.enabled;
        if (!isEnabled) return null;
        const render = SECTION_RENDERERS[section.id];
        return render ? <div key={section.id}>{render()}</div> : null;
      })}
    </>
  );
}
