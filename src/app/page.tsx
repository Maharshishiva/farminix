import type { Metadata } from "next";
import { CategoryWheel } from "@/components/sites/farminix/CategoryWheel";
import { FarmProcessSection } from "@/components/sites/farminix/FarmProcessSection";
import { FeaturedOffer } from "@/components/sites/farminix/FeaturedOffer";
import { HeroCarousel } from "@/components/sites/farminix/HeroCarousel";
import { OpeningSplash } from "@/components/sites/farminix/OpeningSplash";
import { PopularProducts } from "@/components/sites/farminix/PopularProducts";
import { RiceReviews } from "@/components/sites/farminix/RiceReviews";
import { SocialBlog } from "@/components/sites/farminix/SocialBlog";

export const metadata: Metadata = {
  title: "Farminix — From Farm to Family",
};

export default function HomePage() {
  return (
    <>
      <OpeningSplash />
      <HeroCarousel />
      <CategoryWheel />
      <FeaturedOffer />
      <PopularProducts />
      <FarmProcessSection />
      <SocialBlog />
      <RiceReviews />
    </>
  );
}
