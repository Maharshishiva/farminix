"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useInView } from "@/hooks/useInView";
import { MANUFACTURER_DATA } from "@/lib/farminix/data";

const RIBBON_ITEMS = [
  "SOWN IN GUNTUR",
  "SORTEX CLEANED",
  "FSSAI 20126142000933",
  "DIRECT FROM MILL",
  "ZERO SYNTHETIC POLISH",
];

/* Mirrors Zoff's "As seen on Shark Tank" band + scrolling ticker ribbon + pulsing dot */
export function GunturStorySection() {
  const [sectionRef, isInView] = useInView<HTMLElement>({ threshold: 0.2 });

  return (
    <section
      ref={sectionRef}
      className={`shark-section zh-reveal-section${isInView ? " is-in" : ""}`}
      aria-labelledby="guntur-story-heading"
    >
      {/* Animated Yellow/Purple Ribbon Ticker */}
      <div className="shark-ribbon select-none" aria-hidden="true">
        <div className="shark-ribbon__track">
          {[0, 1].map((dup) => (
            <div key={dup} className="shark-ribbon__group">
              {RIBBON_ITEMS.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="inline-flex items-center gap-7"
                >
                  <span>{item}</span>
                  <span>★</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="store-container py-9 sm:py-11 lg:py-12">
        <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-8 lg:gap-10 items-center">
          {/* Framed Photo Screen */}
          <div className="shark-screen zh-reveal-item rounded-[20px] overflow-hidden border-[3px] border-[#141210] shadow-[7px_8px_0_#141210] aspect-[16/10] max-w-[490px] w-full mx-auto lg:mx-0 bg-[#141210]">
            <Image
              src="/sites/farminix/home-farm-hero.webp"
              alt="Farminix sourcing and Guntur heritage"
              width={1676}
              height={939}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
            />
          </div>

          {/* Copy Column */}
          <div className="space-y-5 text-left zh-reveal-item">
            <p className="zh-eyebrow text-[#141210]">
              <span className="shark-dot" aria-hidden="true" />
              Our origin · Andhra Pradesh
            </p>
            <h2
              id="guntur-story-heading"
              className="zh-retro text-[#141210]"
            >
              Built in <em>Guntur.</em>
            </h2>
            <p className="text-[16.5px] sm:text-[17px] text-[#141210]/85 leading-[1.58] max-w-[46ch]">
              We started Farminix right in Gorantla, Guntur by partnering
              directly with generational paddy farmers — replacing long godown
              waits and chemical polishing with optical Sortex cleaning and
              direct-to-home 26 Kg moisture-lock bags.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 pt-1">
              <div className="rounded-2xl bg-[#fbf7ee] border-2 border-[#141210] shadow-[3px_4px_0_#141210] p-4">
                <span className="zoff-font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4f1891]">
                  Manufactured by
                </span>
                <p className="text-sm font-semibold text-[#141210] mt-1">
                  {MANUFACTURER_DATA.manufacturedBy.name}
                </p>
                <p className="text-xs text-[#4a4640] mt-1">
                  Sattenapalli, Andhra Pradesh
                </p>
              </div>
              <div className="rounded-2xl bg-[#fbf7ee] border-2 border-[#141210] shadow-[3px_4px_0_#141210] p-4">
                <span className="zoff-font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4f1891]">
                  Marketed by
                </span>
                <p className="text-sm font-semibold text-[#141210] mt-1">
                  {MANUFACTURER_DATA.marketedBy.name}
                </p>
                <p className="text-xs text-[#4a4640] mt-1">
                  Gorantla, Guntur – 522034
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link href="/manufacturer" className="zh-btn">
                <span>Manufacturer specs</span>
                <ArrowRight size={17} />
              </Link>
              <Link href="/reach-out" className="zh-textlink">
                <span>Our locations</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
