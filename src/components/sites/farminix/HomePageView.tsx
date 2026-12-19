"use client";

import type { ReactNode } from "react";
import { BrandPromiseSection } from "./BrandPromiseSection";
import { CategoryWheel } from "./CategoryWheel";
import { FarmProcessSection } from "./FarmProcessSection";
import { FeaturedOffer } from "./FeaturedOffer";
import { GunturStorySection } from "./GunturStorySection";
import { HeroCarousel } from "./HeroCarousel";
import { KitchenNotesSection } from "./KitchenNotesSection";
import { OpeningSplash } from "./OpeningSplash";
import { PopularProducts } from "./PopularProducts";
import { RiceReviews } from "./RiceReviews";
import { SocialBlog } from "./SocialBlog";
import { useStore } from "./StoreContext";

const SECTION_RENDERERS: Record<string, () => ReactNode> = {
  hero: () => <HeroCarousel />,
  featuredOffer: () => <FeaturedOffer />,
  brandPromise: () => <BrandPromiseSection />,
  categorySection: () => <CategoryWheel />,
  popularProducts: () => <PopularProducts />,
  farmProcess: () => <FarmProcessSection />,
  gunturStory: () => <GunturStorySection />,
  kitchenNotes: () => <KitchenNotesSection />,
  riceReviews: () => <RiceReviews />,
  socialFeeds: () => <SocialBlog />,
};

export function HomePageView() {
  const { siteConfig } = useStore();
  const order = siteConfig.sectionOrder;

  return (
    <>
      <OpeningSplash />
      {order.map((section) => {
        if (!section.enabled) return null;
        const render = SECTION_RENDERERS[section.id];
        return render ? <div key={section.id}>{render()}</div> : null;
      })}
    </>
  );
}
