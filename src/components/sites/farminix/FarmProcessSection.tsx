"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { ABOUT_PAGE_DATA } from "@/lib/farminix/data";

const DISH_CARDS = [
  {
    title: "Family Choice Rice",
    desc: "26 Kg Sortex-cleaned everyday harvest bags",
    href: "/products?category=Rice",
    image: "/sites/farminix/pack-rice-studio.webp",
  },
  {
    title: "Spices & Masalas",
    desc: "Whole red chillies, cloves, cumin & cardamom pouches",
    href: "/products?category=Spices",
    image: "/sites/farminix/pack-whole-spices.webp",
  },
  {
    title: "Dry Fruits & Nuts",
    desc: "Cashews, almonds, kishmish, pistachios & peanuts",
    href: "/products?category=Dry%20Fruits",
    image: "/sites/farminix/pack-dry-fruits.webp",
  },
  {
    title: "Dals & Grocery",
    desc: "Unpolished pulses, sugar & everyday kitchen staples",
    href: "/products?category=Grocery",
    image: "/sites/farminix/pack-grocery-dal.webp",
  },
];

export function FarmProcessSection() {
  const [openStep, setOpenStep] = useState(0);

  return (
    <>
      {/* Exact Zoff "Inside ZOFF / Humans of ZOFF" section */}
      <section
        id="know-the-brand"
        className="inside-zoff"
        aria-labelledby="farm-process-heading"
      >
        <div className="store-container">
          <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-10 lg:gap-14 items-start">
            {/* Left Intro + .inside-film Card */}
            <div className="space-y-6 text-left">
              <div>
                <p className="zh-eyebrow zh-eyebrow--warm mb-3">
                  Inside Farminix
                </p>
                <h2 id="farm-process-heading" className="zh-retro">
                  Humans of <em>Farminix.</em>
                </h2>
                <p className="mt-3 text-[17px] text-[#3d3833] leading-[1.55] max-w-[44ch]">
                  {ABOUT_PAGE_DATA.subheadline}
                </p>
              </div>

              <Link href="/about" className="inside-film group">
                <div className="relative z-10 min-w-0">
                  <span className="zoff-font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#ffdf23] block">
                    Sortex Milled · Guntur
                  </span>
                  <h3 className="inside-film__title mt-2">
                    Behind the pack.
                  </h3>
                  <div className="inside-film__rule" />
                  <p className="text-[13.5px] sm:text-sm text-[#fff9dc]/92 leading-relaxed max-w-[21ch]">
                    Read how our rice goes from fertile Andhra soils to your
                    table.
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 zoff-font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#fff9dc] group-hover:text-[#ffdf23]">
                    <span>Read our story</span>
                    <ArrowRight size={14} />
                  </span>
                </div>
                <div className="inside-film__pack relative z-10 flex items-center justify-center">
                  <Image
                    src="/sites/farminix/farminix_rice_front.webp"
                    alt="Farminix Family Choice Rice Pack"
                    width={460}
                    height={1024}
                    className="h-[195px] sm:h-[236px] w-auto max-w-none scale-[1.06] object-contain drop-shadow-[0_14px_20px_rgba(20,18,16,0.34)] transition-transform duration-300 group-hover:scale-[1.11]"
                  />
                </div>
              </Link>
            </div>

            {/* Right Soft-Bordered Accordion Steps */}
            <div>
              <h3 className="text-[20px] font-semibold tracking-[-0.015em] text-[#141210] mb-4">
                How a grain earns its spot in your bag
              </h3>
              <div className="space-y-3">
                {ABOUT_PAGE_DATA.processSteps.map((item, idx) => {
                  const isOpen = openStep === idx;
                  return (
                    <div
                      key={item.step}
                      className={`inside-step ${isOpen ? "is-open" : ""}`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenStep(isOpen ? -1 : idx)}
                        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                      >
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`zoff-font-mono text-xs font-medium px-2.5 py-1 rounded-full ${
                              isOpen
                                ? "bg-[#4f1891] text-[#fff9dc]"
                                : "bg-[#ede4d2] text-[#141210]"
                            }`}
                          >
                            {item.step}
                          </span>
                          <span className="text-[18px] font-semibold tracking-[-0.015em] text-[#141210]">
                            {item.title}
                          </span>
                        </div>
                        <span className="w-8 h-8 rounded-full border border-[#e4dcc9] flex items-center justify-center shrink-0 text-[#4f1891]">
                          {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 text-[15px] text-[#4a4640] leading-[1.6] pl-[64px]">
                          {item.desc}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Exact Zoff full-bleed "What are you cooking today?" band (orange -> Farminix purple) */}
      <section
        className="dish-section"
        aria-labelledby="dish-section-heading"
      >
        <div className="store-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="zh-eyebrow zh-eyebrow--sun mb-3">
                Shop by collection
              </p>
              <h2
                id="dish-section-heading"
                className="zh-retro zh-retro--cream"
              >
                What are you{" "}
                <span className="zh-underlined">cooking today?</span>
              </h2>
              <p className="mt-2.5 text-[15px] sm:text-[16px] text-[#fff9dc]/85 max-w-[46ch] leading-[1.5]">
                From comforting everyday dals to aromatic biryanis, start with
                pantry staples chosen for real flavour.
              </p>
            </div>

            <Link
              href="/products"
              className="zh-textlink zh-textlink--light self-start md:self-auto"
            >
              <span>View full pantry</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 lg:gap-5 mt-6">
            {DISH_CARDS.map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className="dish-link group"
              >
                <div className="dish-photo">
                  <Image
                    src={card.image}
                    alt={card.title}
                    width={880}
                    height={660}
                    loading="lazy"
                  />
                </div>
                <div>
                  <h3 className="text-[15.5px] sm:text-[19px] font-semibold tracking-[-0.02em] leading-snug text-[#fff9dc] flex items-center justify-between gap-1.5 sm:gap-2">
                    <span>{card.title}</span>
                    <ArrowRight
                      size={16}
                      className="shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#fff9dc]/80 mt-1 leading-[1.45]">{card.desc}</p>
                </div>
              </Link>
            ))}
          </div>

          {/* Exact Zoff .rtc-banner spotlight inside the purple band */}
          <div className="rtc-banner">
            <div className="space-y-3 text-left">
              <span className="zh-eyebrow zh-eyebrow--warm">
                Kitchen spotlight
              </span>
              <h3 className="zoff-font-display text-[clamp(24px,2.9vw,36px)] leading-[1.04] text-[#141210]">
                Less middlemen. More{" "}
                <span className="text-[#4f1891]">real flavour.</span>
              </h3>
              <p className="text-[14.5px] sm:text-[15px] text-[#3d3833] leading-[1.55] max-w-[46ch]">
                Discover our upcoming range of Guntur Red Chilly Powder, golden
                turmeric, groundnut oil, and handpicked dry fruits — all tracked
                under the Farminix promise.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link href="/products?category=Powders" className="zh-btn">
                  <span>Explore powders</span>
                  <ArrowRight size={17} />
                </Link>
                <Link
                  href="/product/groundnut-oil"
                  className="zh-textlink"
                >
                  <span>Groundnut Oil</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 max-w-[320px] w-full mx-auto md:ml-auto">
              <div className="rounded-xl overflow-hidden bg-[#92e1c7] aspect-square">
                <Image
                  src="/sites/farminix/chef-spotlight.webp"
                  alt="Indian home chef holding Farminix Cardamom Pod pouch"
                  width={760}
                  height={895}
                  loading="lazy"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="rounded-xl overflow-hidden bg-[#e4d5ff] aspect-square mt-2">
                <Image
                  src="/sites/farminix/pack-chilly-powder.webp"
                  alt="Farminix Red Chilly Powder Pouch"
                  width={880}
                  height={660}
                  loading="lazy"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
