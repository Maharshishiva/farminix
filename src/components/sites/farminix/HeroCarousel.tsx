"use client";

import type { CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { HERO_CONFIG } from "@/lib/farminix/data";

export function HeroCarousel() {
  const router = useRouter();
  if (!HERO_CONFIG.enabled) return null;

  return (
    <section
      className="home-hero-carousel"
      aria-label="Farminix home banners"
    >
      <div role="group">
        <div
          className="home-custom-banner"
          style={
            {
              backgroundColor: "#f5effa",
              color: "#21123e",
              "--banner-accent": "#7622b7",
            } as CSSProperties
          }
        >
          <img
            src={HERO_CONFIG.bannerImage}
            alt={HERO_CONFIG.altText}
            loading="eager"
          />
          <button
            type="button"
            className="home-banner-action"
            onClick={() => router.push(HERO_CONFIG.shopNowUrl)}
          >
            {HERO_CONFIG.buttonText}
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}
