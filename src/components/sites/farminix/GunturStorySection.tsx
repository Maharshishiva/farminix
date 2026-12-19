import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MANUFACTURER_DATA } from "@/lib/farminix/data";

const RIBBON_ITEMS = [
  "SOWN IN GUNTUR",
  "SORTEX CLEANED",
  "FSSAI 20126142000933",
  "DIRECT FROM MILL",
  "ZERO SYNTHETIC POLISH",
];

/* Mirrors Zoff's deep navy "As seen on Shark Tank" band + yellow ribbon */
export function GunturStorySection() {
  return (
    <section className="shark-section" aria-labelledby="guntur-story-heading">
      {/* Yellow Ribbon */}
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

      <div className="store-container py-9 sm:py-10 lg:py-12">
        <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-8 lg:gap-10 items-center">
          {/* Framed Photo Screen */}
          <div className="rounded-[20px] overflow-hidden border-2 border-[#fff9dc]/25 shadow-[0_24px_48px_-22px_rgba(0,0,0,0.55)] aspect-[16/10] max-w-[490px] w-full mx-auto lg:mx-0 bg-[#141210]">
            <Image
              src="/sites/farminix/home-farm-hero.webp"
              alt="Farminix sourcing and Guntur heritage"
              width={1676}
              height={939}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Copy Column */}
          <div className="space-y-5 text-left">
            <p className="zh-eyebrow zh-eyebrow--sun">
              Our origin · Andhra Pradesh
            </p>
            <h2
              id="guntur-story-heading"
              className="zh-retro zh-retro--dark-bg"
            >
              Built in <em>Guntur.</em>
            </h2>
            <p className="text-[17px] text-[#fbf7ee]/85 leading-[1.6] max-w-[46ch]">
              We started Farminix right in Gorantla, Guntur by partnering
              directly with generational paddy farmers — replacing long godown
              waits and chemical polishing with optical Sortex cleaning and
              direct-to-home 26 Kg moisture-lock bags.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl bg-white/6 border border-white/12 p-4">
                <span className="zoff-font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#ffdf23]">
                  Manufactured by
                </span>
                <p className="text-sm font-semibold text-[#fff9dc] mt-1">
                  {MANUFACTURER_DATA.manufacturedBy.name}
                </p>
                <p className="text-xs text-[#fbf7ee]/70 mt-1">
                  Sattenapalli, Andhra Pradesh
                </p>
              </div>
              <div className="rounded-2xl bg-white/6 border border-white/12 p-4">
                <span className="zoff-font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#ffdf23]">
                  Marketed by
                </span>
                <p className="text-sm font-semibold text-[#fff9dc] mt-1">
                  {MANUFACTURER_DATA.marketedBy.name}
                </p>
                <p className="text-xs text-[#fbf7ee]/70 mt-1">
                  Gorantla, Guntur – 522034
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link href="/manufacturer" className="zh-btn--paper">
                <span>Manufacturer specs</span>
                <ArrowRight size={17} />
              </Link>
              <Link href="/reach-out" className="zh-textlink zh-textlink--light">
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
