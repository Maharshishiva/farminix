"use client";

import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { HERO_CONFIG } from "@/lib/farminix/data";

const USP_ITEMS = [
  "Direct quality sourcing",
  "Sortex cleaned, zero chemical polish",
  "26 Kg moisture-lock bags",
  "100% genuine harvest",
  "Express doorstep delivery",
];

export function HeroCarousel() {
  const router = useRouter();

  if (!HERO_CONFIG.enabled) return null;

  return (
    <>
      <section
        className="home-hero-carousel"
        aria-label="Farminix home banner"
      >
        <div className="relative bg-[#f3ecfa]">
          <div className="max-w-[1440px] mx-auto relative">
            <div className="relative w-full aspect-[16/9] md:aspect-[1678/840] max-h-[680px] overflow-hidden bg-[#f3ecfa]">
              <img
                src={HERO_CONFIG.bannerImage}
                alt={HERO_CONFIG.altText}
                loading="eager"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute bottom-5 left-5 sm:bottom-10 sm:left-10 z-10 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => router.push(HERO_CONFIG.shopNowUrl)}
                  className="zoff-btn-yellow cursor-pointer"
                >
                  <span>{HERO_CONFIG.buttonText}</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div
        className="zoff-usp-marquee select-none"
        aria-label="Farminix quality promises"
      >
        <div className="zoff-ticker-track">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="zoff-ticker-group"
              aria-hidden={dup === 1 || undefined}
            >
              {USP_ITEMS.map((item) => (
                <span key={`${dup}-${item}`} className="zoff-ticker-item">
                  <span>{item}</span>
                  <span className="text-[#ffd426]/80" aria-hidden="true">
                    ·
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
