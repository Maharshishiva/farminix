"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useInView } from "@/hooks/useInView";
import { ABOUT_PAGE_DATA } from "@/lib/farminix/data";

/* Mirrors Zoff's full-bleed yellow #shilpa-pick ambassador band with tilted hover lift & noteIn */
export function BrandPromiseSection() {
  const [sectionRef, isInView] = useInView<HTMLElement>({ threshold: 0.2 });

  return (
    <section
      ref={sectionRef}
      id="brand-promise"
      className={`shilpa-section zh-reveal-section${isInView ? " is-in" : ""}`}
      aria-labelledby="brand-promise-heading"
    >
      <div className="store-container">
        <div className="grid lg:grid-cols-[0.88fr_1.12fr] gap-8 lg:gap-12 items-start">
          {/* Left Tilted Photo Cards + Handwritten Note + Grounded Mill Strip */}
          <div className="flex flex-col items-center lg:items-start gap-6">
            <div className="relative w-full max-w-[380px] sm:max-w-[420px] pt-5 sm:pt-2 pb-4">
              <div className="shilpa-photo-main w-[74%] aspect-[4/5] rounded-[22px] overflow-hidden border-[3px] border-[#141210] bg-[#fff9dc] shadow-[6px_8px_0_#141210]">
                <Image
                  src="/sites/farminix/promise-ambassador.webp"
                  alt="Everyday Indian home cook holding Farminix Family Choice Rice 26 Kg bag"
                  width={760}
                  height={895}
                  loading="lazy"
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="shilpa-photo-sub absolute bottom-0 right-0 w-[54%] aspect-square rounded-[20px] overflow-hidden border-[3px] border-[#141210] shadow-[5px_7px_0_#141210] bg-[#e4d5ff]">
                <Image
                  src="/sites/farminix/pack-powders-duo.webp"
                  alt="Farminix Turmeric Powder and Red Chilly Powder pouches"
                  width={880}
                  height={660}
                  loading="lazy"
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="shilpa-note absolute -top-1 right-2 sm:right-6 rounded-2xl border-2 border-[#141210] bg-[#fbf7ee] px-3.5 py-1.5 shadow-[4px_4px_0_#141210]">
                <p className="zoff-font-hand text-[22px] sm:text-[26px] leading-none text-[#4f1891]">
                  Pure Guntur harvest!
                </p>
              </div>
            </div>

            <div className="w-full max-w-[420px] grid grid-cols-3 gap-2 rounded-2xl bg-[#fff9dc] border-2 border-[#141210] shadow-[4px_5px_0_#141210] p-3 text-center zh-reveal-item">
              <div>
                <strong className="zoff-font-display text-lg text-[#4f1891] block leading-tight">
                  100%
                </strong>
                <span className="zoff-font-mono text-[10px] uppercase tracking-wider text-[#141210]/80">
                  Sortex Clean
                </span>
              </div>
              <div className="border-x border-[#141210]/15 px-1">
                <strong className="zoff-font-display text-lg text-[#138a44] block leading-tight">
                  0%
                </strong>
                <span className="zoff-font-mono text-[10px] uppercase tracking-wider text-[#141210]/80">
                  Synthetic Polish
                </span>
              </div>
              <div>
                <strong className="zoff-font-display text-lg text-[#141210] block leading-tight">
                  26 Kg
                </strong>
                <span className="zoff-font-mono text-[10px] uppercase tracking-wider text-[#141210]/80">
                  Direct Bag
                </span>
              </div>
            </div>
          </div>

          {/* Right Philosophy Copy + Compact 2x2 Pillars */}
          <div className="space-y-4 text-left">
            <div className="zh-reveal-item">
              <p className="zh-eyebrow text-[#141210] mb-2">
                <ShieldCheck size={15} className="text-[#4f1891]" />
                {ABOUT_PAGE_DATA.philosophyTitle}
              </p>
              <h2 id="brand-promise-heading" className="zh-retro">
                Lift the lid. <em>Smell home.</em>
              </h2>
              <p className="mt-2.5 text-[15.5px] sm:text-[16.5px] text-[#141210]/85 leading-[1.5] max-w-[48ch]">
                {ABOUT_PAGE_DATA.philosophySubtitle}. Zero middlemen inflating
                prices, zero harsh chemical bleaches — honest nutrition sealed
                at the source.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ABOUT_PAGE_DATA.philosophyPillars.map((pillar, i) => (
                <article
                  key={pillar.title}
                  style={{ "--reveal-delay": `${i * 75}ms` } as CSSProperties}
                  className="zh-reveal-card rounded-2xl bg-[#fbf7ee] border-2 border-[#141210] shadow-[3px_4px_0_#141210] p-4 flex flex-col justify-between gap-2 transition-transform duration-200 hover:-translate-y-1 hover:shadow-[5px_7px_0_#141210]"
                >
                  <div>
                    <span className="zoff-font-mono text-[10px] uppercase tracking-[0.14em] text-[#4f1891] font-semibold">
                      {pillar.tag}
                    </span>
                    <h3 className="text-[16.5px] font-semibold tracking-[-0.015em] text-[#141210] mt-0.5">
                      {pillar.title}
                    </h3>
                    <p className="text-[13.5px] text-[#3d3833] leading-[1.5] mt-1">
                      {pillar.desc}
                    </p>
                  </div>
                  <span className="zoff-font-mono text-[10.5px] font-semibold text-[#138a44]">
                    {pillar.guarantee}
                  </span>
                </article>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link href="/products" className="zh-btn">
                <span>Shop the pantry</span>
                <ArrowRight size={17} />
              </Link>
              <Link href="/about" className="zh-textlink">
                <span>Read founder&apos;s letter</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
