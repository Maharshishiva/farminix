import type { Metadata } from "next";
import { CategoryWheel } from "@/components/sites/farminix/CategoryWheel";
import { FeaturedOffer } from "@/components/sites/farminix/FeaturedOffer";
import { HeroCarousel } from "@/components/sites/farminix/HeroCarousel";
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
      <FeaturedOffer />
      <CategoryWheel />
      <PopularProducts />
      <SocialBlog />
      <RiceReviews />
    </>
  );
}
