import type { Metadata } from "next";
import { BrandPromiseSection } from "@/components/sites/farminix/BrandPromiseSection";
import { CategoryWheel } from "@/components/sites/farminix/CategoryWheel";
import { FarmProcessSection } from "@/components/sites/farminix/FarmProcessSection";
import { FeaturedOffer } from "@/components/sites/farminix/FeaturedOffer";
import { GunturStorySection } from "@/components/sites/farminix/GunturStorySection";
import { HeroCarousel } from "@/components/sites/farminix/HeroCarousel";
import { KitchenNotesSection } from "@/components/sites/farminix/KitchenNotesSection";
import { PopularProducts } from "@/components/sites/farminix/PopularProducts";
import { RiceReviews } from "@/components/sites/farminix/RiceReviews";
import { SocialBlog } from "@/components/sites/farminix/SocialBlog";

export const metadata: Metadata = {
  title: "Farminix — From Farm to Family",
};

export default function HomePage() {
  return (
    <>
      <HeroCarousel />
      <CategoryWheel />
      <PopularProducts />
      <FeaturedOffer />
      <FarmProcessSection />
      <BrandPromiseSection />
      <RiceReviews />
      <GunturStorySection />
      <KitchenNotesSection />
      <SocialBlog />
    </>
  );
}
