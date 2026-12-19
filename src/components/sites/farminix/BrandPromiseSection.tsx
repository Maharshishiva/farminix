import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { ABOUT_PAGE_DATA } from "@/lib/farminix/data";

/* Mirrors Zoff's editorial Shilpa/Promise band: tilted photo stack + Caveat note + philosophy pillars */
export function BrandPromiseSection() {
  return (
    <section
      className="bg-[#fbf7ee] store-section"
      aria-labelledby="brand-promise-heading"
    >
      <div className="store-container">
        <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-12 lg:gap-16 items-center">
          {/* Left Tilted Photo Cards + Handwritten Caveat Note */}
          <div className="relative flex items-center justify-center py-6">
            <div className="relative w-full max-w-[440px]">
              <div className="w-[74%] aspect-[4/5] rounded-[22px] overflow-hidden border border-[#e4dcc9] bg-[#ffdf23] p-5 -rotate-3 shadow-[0_24px_50px_-24px_rgba(20,18,16,0.3)] flex items-center justify-center">
                <img
                  src="/sites/farminix/farminix_rice_front.webp"
                  alt="Farminix Family Choice Rice 26 Kg"
                  loading="lazy"
                  className="h-full w-auto object-contain drop-shadow-xl"
                />
              </div>

              <div className="absolute -bottom-4 right-0 w-[56%] aspect-square rounded-[20px] overflow-hidden border-4 border-[#fbf7ee] rotate-3 shadow-[0_22px_44px_-22px_rgba(20,18,16,0.38)] bg-[#f5efe4]">
                <img
                  src="/sites/farminix/farminix_rice_back.webp"
                  alt="Farminix Family Choice Rice nutrition & traceability"
                  loading="lazy"
                  className="w-full h-full object-contain p-3 bg-[#fff9dc]"
                />
              </div>

              <p className="zoff-font-hand absolute -top-2 right-2 sm:right-6 text-[28px] sm:text-[32px] leading-none text-[#4f1891] rotate-6">
                Pure Guntur harvest!
              </p>
            </div>
          </div>

          {/* Right Philosophy Copy + 4 Clean Soft-Bordered Pillars */}
          <div className="space-y-6 text-left">
            <div>
              <p className="zh-eyebrow zh-eyebrow--warm mb-3">
                <ShieldCheck size={15} />
                {ABOUT_PAGE_DATA.philosophyTitle}
              </p>
              <h2 id="brand-promise-heading" className="zh-retro">
                Lift the lid. <em>Smell home.</em>
              </h2>
              <p className="mt-3 text-[17px] text-[#3d3833] leading-[1.55] max-w-[48ch]">
                {ABOUT_PAGE_DATA.philosophySubtitle}. Zero middlemen inflating
                prices, zero harsh chemical bleaches — honest nutrition sealed
                at the source.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {ABOUT_PAGE_DATA.philosophyPillars.map((pillar) => (
                <article
                  key={pillar.title}
                  className="rounded-2xl bg-[#f5efe4] border border-[#e4dcc9] p-5 flex flex-col justify-between gap-3"
                >
                  <div>
                    <span className="zoff-font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#4f1891]">
                      {pillar.tag}
                    </span>
                    <h3 className="text-[18px] font-semibold tracking-[-0.015em] text-[#141210] mt-1">
                      {pillar.title}
                    </h3>
                    <p className="text-[14px] text-[#4a4640] leading-[1.55] mt-1.5">
                      {pillar.desc}
                    </p>
                  </div>
                  <span className="zoff-font-mono text-[11px] font-medium text-[#1e8a4c]">
                    {pillar.guarantee}
                  </span>
                </article>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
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
