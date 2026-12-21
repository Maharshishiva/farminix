"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useInView } from "@/hooks/useInView";

const RECIPE_CARDS = [
  {
    title: "Fluffy Everyday Pulao",
    tag: "Family Choice Rice · 20 min",
    href: "/product/farminix-family-choice-rice",
    image: "/sites/farminix/intro-rice-bowl.webp",
  },
  {
    title: "Fiery Guntur Tadka",
    tag: "Red Chilly & Cumin · 10 min",
    href: "/product/red-chilly-powder",
    image: "/sites/farminix/intro-chilly.webp",
  },
  {
    title: "Aromatic Spice Blend",
    tag: "Cardamom & Cloves · 15 min",
    href: "/products?category=Spices",
    image: "/sites/farminix/intro-masala-bowl.webp",
  },
];

/* Mirrors Zoff's mint #cook-with-natasha band with animated hand-drawn SVG arrow & noteIn pop */
export function ChefRecipesSection() {
  const [sectionRef, isDrawn] = useInView<HTMLElement>({ threshold: 0.3 });

  return (
    <section
      ref={sectionRef}
      id="cook-with-farminix"
      className={`chef-section arrow-armed zh-reveal-section${
        isDrawn ? " is-drawn is-in" : ""
      }`}
      aria-labelledby="chef-recipes-heading"
    >
      <div className="store-container">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-8 lg:gap-14 items-center">
          {/* Copy + 3 Quick Recipe Pairings */}
          <div className="space-y-5 text-left min-w-0">
            <p className="zh-eyebrow text-[#141210] zh-reveal-item">
              <span className="text-[#4f1891]" aria-hidden="true">
                ●
              </span>
              From the Farminix kitchen
            </p>
            <h2
              id="chef-recipes-heading"
              className="zh-retro text-[clamp(32px,4.5vw,56px)] leading-[0.95] zh-reveal-item"
            >
              Cooked at home.
              <br />
              Sourced by <em>Farminix.</em>
            </h2>
            <p className="text-[16px] sm:text-[17.5px] text-[#141210]/85 leading-[1.52] max-w-[46ch] zh-reveal-item">
              Cook it. Plate it. Let them ask for seconds. Honest Andhra rice,
              pure spices, and unpolished staples built for the dishes your
              family already loves.
            </p>

            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:grid sm:grid-cols-3 pt-1">
              {RECIPE_CARDS.map((card, i) => (
                <Link
                  key={card.title}
                  href={card.href}
                  style={{ "--reveal-delay": `${i * 90}ms` } as CSSProperties}
                  className="chef-recipe-card zh-reveal-card group w-[66vw] max-w-[230px] shrink-0 snap-start sm:w-auto sm:max-w-none"
                >
                  <div className="aspect-square w-full overflow-hidden rounded-xl bg-[#f5efe4] mb-2.5">
                    <Image
                      src={card.image}
                      alt={card.title}
                      width={480}
                      height={480}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <p className="text-[14px] font-semibold text-[#141210] leading-snug">
                    {card.title}
                  </p>
                  <span className="zoff-font-mono text-[10px] uppercase tracking-[0.1em] text-[#4f1891] mt-1 block">
                    {card.tag}
                  </span>
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link href="/recipes" className="zh-btn">
                <span>Explore recipes</span>
                <ArrowRight size={17} />
              </Link>
              <Link href="/products?category=Spices" className="zh-textlink">
                <span>Shop spices</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Right Framed Home Chef Visual + Zoff Hand-Drawn SVG Arrow */}
          <div className="relative mx-auto w-full max-w-[420px]">
            <svg
              className="chef-arrow hidden sm:block"
              viewBox="0 0 140 80"
              fill="none"
              aria-hidden="true"
            >
              <path
                className="chef-arrow__line"
                d="M10 14 C 52 8, 92 22, 118 62"
                stroke="#4f1891"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeDasharray="320"
              />
              <path
                className="chef-arrow__head"
                d="M103 55 L119 64 L123 46"
                stroke="#4f1891"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="50"
              />
            </svg>
            <div className="chef-photo-card">
              <Image
                src="/sites/farminix/chef-spotlight.webp"
                alt="Home chef smiling with Farminix Cardamom Pod pouch"
                width={760}
                height={895}
                loading="lazy"
                className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>
            <div className="chef-note-pill">
              <span className="zoff-font-hand text-[22px] leading-none text-[#4f1891] block">
                home chef pick
              </span>
              <span className="zoff-font-mono text-[10px] uppercase tracking-[0.14em] text-[#141210]">
                Pure Guntur aroma
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
