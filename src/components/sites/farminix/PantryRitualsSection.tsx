"use client";

import type { CSSProperties, PointerEvent } from "react";
import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useInView, useScrollParallaxVar } from "@/hooks/useInView";

const RITUAL_ITEMS = [
  {
    title: "Golden Morning",
    meta: "Turmeric · Warm milk · Pure spice",
    href: "/product/turmeric-powder",
    image: "/sites/farminix/pack-turmeric-powder.webp",
  },
  {
    title: "Everyday Protein",
    meta: "Unpolished Farm Dal · Slow-cooked",
    href: "/products?category=Grocery",
    image: "/sites/farminix/pack-grocery-dal.webp",
  },
  {
    title: "Evening Crunch",
    meta: "Almonds · Cashews · Kishmish",
    href: "/products?category=Dry%20Fruits",
    image: "/sites/farminix/pack-dry-fruits.webp",
  },
  {
    title: "Clean Cooking",
    meta: "Cold-Pressed Groundnut Oil",
    href: "/product/groundnut-oil",
    image: "/sites/farminix/pack-groundnut-oil.webp",
  },
];

/* Deterministic botanical motes (matches Zoff's 16 floating particles with zero SSR hydration mismatch) */
const VEDA_MOTES = [
  { left: "6%", size: "4px", color: "#c9a44a", dur: "12s", delay: "-2s", dx: "18px", o: "0.5" },
  { left: "14%", size: "6px", color: "#8fa876", dur: "15s", delay: "-7s", dx: "-22px", o: "0.45" },
  { left: "21%", size: "3.5px", color: "#b5733d", dur: "11s", delay: "-4s", dx: "14px", o: "0.55" },
  { left: "28%", size: "5.5px", color: "#e0c77a", dur: "14s", delay: "-9s", dx: "-16px", o: "0.6" },
  { left: "35%", size: "4.5px", color: "#7c9464", dur: "13s", delay: "-1s", dx: "24px", o: "0.42" },
  { left: "42%", size: "7px", color: "#c9a44a", dur: "16s", delay: "-11s", dx: "-20px", o: "0.48" },
  { left: "49%", size: "3.5px", color: "#8fa876", dur: "10s", delay: "-5s", dx: "10px", o: "0.58" },
  { left: "56%", size: "5px", color: "#b5733d", dur: "13.5s", delay: "-3s", dx: "-26px", o: "0.44" },
  { left: "63%", size: "6.5px", color: "#e0c77a", dur: "15.5s", delay: "-8s", dx: "20px", o: "0.52" },
  { left: "70%", size: "4px", color: "#7c9464", dur: "11.5s", delay: "-6s", dx: "-12px", o: "0.62" },
  { left: "76%", size: "5.5px", color: "#c9a44a", dur: "14.5s", delay: "-12s", dx: "28px", o: "0.4" },
  { left: "82%", size: "4.5px", color: "#8fa876", dur: "12.5s", delay: "-2.5s", dx: "-18px", o: "0.54" },
  { left: "88%", size: "6px", color: "#b5733d", dur: "16.5s", delay: "-10s", dx: "16px", o: "0.46" },
  { left: "93%", size: "3.5px", color: "#e0c77a", dur: "10.5s", delay: "-4.5s", dx: "-14px", o: "0.56" },
  { left: "32%", size: "5px", color: "#c9a44a", dur: "17s", delay: "-13s", dx: "22px", o: "0.38" },
  { left: "67%", size: "4px", color: "#7c9464", dur: "12.2s", delay: "-6.5s", dx: "-24px", o: "0.5" },
];

/* Mirrors Zoff's sage #zoff-veda band with ambient blobs, 16 motes, --vp scroll parallax & 3D glare card tilt */
export function PantryRitualsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [observeRef, isInView] = useInView<HTMLDivElement>({ threshold: 0.18 });
  useScrollParallaxVar(sectionRef, "--vp");

  const handleCardMove = (e: PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType === "touch") return;
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / (r.width || 1);
    const y = (e.clientY - r.top) / (r.height || 1);
    card.style.setProperty("--ry", `${((x - 0.5) * 10).toFixed(2)}deg`);
    card.style.setProperty("--rx", `${((0.5 - y) * 8).toFixed(2)}deg`);
    card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    card.classList.add("is-tilting");
  };

  const handleCardLeave = (e: PointerEvent<HTMLAnchorElement>) => {
    const card = e.currentTarget;
    card.classList.remove("is-tilting");
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  };

  return (
    <section
      ref={sectionRef}
      id="farminix-rituals"
      className={`rituals-section veda-armed${isInView ? " is-in" : ""}`}
      aria-labelledby="pantry-rituals-heading"
    >
      {/* Ambient Drifting Blobs + 16 Floating Botanical Motes */}
      <div className="veda-ambient" aria-hidden="true">
        <span className="veda-blob veda-blob--sage" />
        <span className="veda-blob veda-blob--gold" />
        <span className="veda-blob veda-blob--blush" />
        {VEDA_MOTES.map((mote, i) => (
          <span
            key={i}
            className="veda-mote"
            style={
              {
                left: mote.left,
                "--s": mote.size,
                "--c": mote.color,
                "--t": mote.dur,
                "--d": mote.delay,
                "--dx": mote.dx,
                "--o": mote.o,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div ref={observeRef} className="store-container relative z-10">
        <div className="grid lg:grid-cols-[0.88fr_1.12fr] gap-8 lg:gap-14 items-center">
          {/* Left Intro Column */}
          <div className="veda-intro space-y-4 text-left min-w-0">
            <p className="zh-eyebrow text-[#134427]">
              <span aria-hidden="true">●</span> Farminix essentials
            </p>
            <h2
              id="pantry-rituals-heading"
              className="zh-retro text-[clamp(32px,4.2vw,52px)] leading-[0.96] text-[#141210]"
            >
              Small rituals.
              <br />
              Everyday <em className="veda-underline">comfort.</em>
            </h2>
            <p className="text-[15.5px] sm:text-[17px] text-[#28362c] leading-[1.55] max-w-[34ch] sm:max-w-[42ch] break-words">
              Simple pantry habits — pure haldi, unpolished dal, wholesome nuts,
              and honest oils — that make ordinary days feel a little richer.
            </p>
            <div className="pt-2">
              <Link href="/essentials" className="zh-btn zh-btn--green">
                <span>Explore pantry essentials</span>
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>

          {/* Right 3D-Tilt Ritual Cards */}
          <div className="veda-grid space-y-3 min-w-0">
            {RITUAL_ITEMS.map((item, i) => (
              <Link
                key={item.title}
                href={item.href}
                onPointerMove={handleCardMove}
                onPointerLeave={handleCardLeave}
                style={{ "--reveal-delay": `${i * 95}ms` } as CSSProperties}
                className="ritual-card veda-card group"
              >
                <div className="veda-card__thumb w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-2xl bg-[#fbf7ee] border border-[#141210]/12 p-1.5 shrink-0 flex items-center justify-center overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    width={160}
                    height={160}
                    loading="lazy"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[18px] font-semibold tracking-[-0.015em] text-[#141210]">
                    {item.title}
                  </h3>
                  <p className="text-[13.5px] text-[#3a4a3f] mt-0.5 truncate">
                    {item.meta}
                  </p>
                </div>
                <span className="w-10 h-10 rounded-full border border-[#141210]/20 bg-[#fbf7ee] flex items-center justify-center shrink-0 text-[#141210] transition-colors group-hover:bg-[#138a44] group-hover:text-white group-hover:border-[#138a44]">
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
