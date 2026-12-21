"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Leaf, Plus } from "lucide-react";
import "@/lib/farminix/pages.css";
import { CUTOUT_IMAGES } from "@/lib/farminix/cutouts";
import { ABOUT_PAGE_DATA } from "@/lib/farminix/data";
import { useStore } from "./StoreContext";

const NUMBERS = [
  { num: "100%", label: "Sortex Cleaned" },
  { num: "0%", label: "Synthetic Polish" },
  { num: "26 Kg", label: "Direct Family Bag" },
  { num: "Guntur", label: "Andhra Pradesh Origin" },
];

const PANTRY_SHOWCASE = [
  {
    name: "Family Choice Rice",
    tag: "26 Kg Flagship",
    desc: "Naturally aged, optical Sortex-cleaned rice packed directly from Guntur for light, fluffy everyday meals.",
    bg: "#ffdf23",
    cutout: CUTOUT_IMAGES.rice,
    href: "/product/farminix-family-choice-rice",
    wide: true,
  },
  {
    name: "Red Chilly Powder",
    tag: "Guntur Origin",
    desc: "Sun-dried Andhra chillies milled for vibrant natural crimson colour.",
    bg: "#ffd0cf",
    cutout: CUTOUT_IMAGES.chilly,
    href: "/product/red-chilly-powder",
  },
  {
    name: "Pure Turmeric",
    tag: "Everyday Care",
    desc: "Warm, earthy haldi with zero artificial dyes or starch fillers.",
    bg: "#fff0a7",
    cutout: CUTOUT_IMAGES.turmeric,
    href: "/product/turmeric-powder",
  },
  {
    name: "Cold-Pressed Oil",
    tag: "Traditional Press",
    desc: "Golden groundnut oil that brings back authentic homemade tadka aroma.",
    bg: "#e4d5ff",
    cutout: CUTOUT_IMAGES.oil,
    href: "/product/groundnut-oil",
  },
];

const ABOUT_FAQS = [
  {
    q: "Where is Farminix headquartered and milled?",
    a: "Farminix Private Limited is headquartered at Flat No 302, Srinivasa Towers, Gorantla, Guntur – 522034, Andhra Pradesh, with milling and dispatch coordinated in Palnadu and Guntur districts.",
  },
  {
    q: "Is Farminix Family Choice Rice chemically polished?",
    a: "No. Every grain goes through optical Sortex cleaning and natural resting so you get uniform, honest rice without synthetic bleaches or artificial polish.",
  },
  {
    q: "Why sell rice in a 26 Kg moisture-lock bag?",
    a: "The 26 Kg family pack cuts unnecessary retail packaging layers, protects aroma against humidity, and passes direct-to-home value straight to households.",
  },
  {
    q: "How can I contact the team for bulk orders or feedback?",
    a: "Call us at +91 7989743595, email info@farminix.in, or send a note through our Contact page — every message is read by our Guntur team.",
  },
];

const USP_RIBBON = [
  "DIRECT FROM GUNTUR",
  "SORTEX CLEANED",
  "ZERO SYNTHETIC POLISH",
  "26 KG MOISTURE-LOCK BAG",
  "FSSAI TRACEABLE",
  "FAIR FARMER DIGNITY",
];

export function AboutView() {
  const { siteConfig } = useStore();
  const aboutCfg = siteConfig.aboutPage;
  const mCfg = siteConfig.manufacturerPage;
  const processSteps =
    aboutCfg.steps && aboutCfg.steps.length > 0
      ? aboutCfg.steps.map((s, idx) => ({
          step:
            ABOUT_PAGE_DATA.processSteps[idx]?.step ||
            String(idx + 1).padStart(2, "0"),
          title: s.title,
          desc: s.description,
        }))
      : ABOUT_PAGE_DATA.processSteps;
  const data = {
    ...ABOUT_PAGE_DATA,
    headline: aboutCfg.headline || ABOUT_PAGE_DATA.headline,
    subheadline: aboutCfg.subheadline || ABOUT_PAGE_DATA.subheadline,
    founderLetter: aboutCfg.founderLetter || ABOUT_PAGE_DATA.founderLetter,
    processSteps,
    tags: aboutCfg.tags?.length ? aboutCfg.tags : ABOUT_PAGE_DATA.tags,
    companyAddress: mCfg.address || ABOUT_PAGE_DATA.companyAddress,
    contactPhone: mCfg.contactPhone || ABOUT_PAGE_DATA.contactPhone,
    contactEmail: mCfg.contactEmail || ABOUT_PAGE_DATA.contactEmail,
  };
  const customHeroImage =
    aboutCfg.featuredImage && aboutCfg.featuredImage !== ABOUT_PAGE_DATA.heroImage
      ? aboutCfg.featuredImage
      : "/sites/farminix/home-farm-hero.webp";
  const [firstSentence, ...restHeadline] = data.headline.split(".");
  const secondPart = restHeadline.join(".").trim();
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Strip the trailing duplicate signature from founderSignoff so it renders once cleanly.
  const signoffBody = data.founderSignoff
    .replace(/\n*With endless gratitude[\s\S]*$/i, "")
    .trim();

  const stepCutouts = [
    { img: CUTOUT_IMAGES.rice, color: "#ffe6a0", tag: "Harvest & Sourcing" },
    { img: CUTOUT_IMAGES.wholeSpices, color: "#d2f5df", tag: "Optical Sortex" },
    { img: CUTOUT_IMAGES.dal, color: "#e4d5ff", tag: "Natural Aging" },
    { img: CUTOUT_IMAGES.rice, color: "#d6edff", tag: "Direct Doorstep" },
  ];

  return (
    <div className="zabt store-information-page store-about-page w-full text-[#141210] bg-[#fbf7ee]">
      {/* Cream Editorial Hero with 3 Tilted Polaroids (Zoff About-us parity) */}
      <section className="py-10 sm:py-14 lg:py-16 overflow-hidden">
        <div className="store-container">
          <nav className="zoff-font-mono text-[11px] uppercase tracking-[0.16em] text-[#4a4640] mb-6 text-left">
            <Link href="/" className="hover:underline">
              Home
            </Link>{" "}
            / <span>Our Story</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 text-left">
              <span className="store-eyebrow">
                <Leaf size={14} />
                Hello from Guntur
              </span>

              <div className="space-y-4">
                <h1 className="zoff-heading-yellow text-4xl sm:text-6xl lg:text-7xl">
                  {secondPart ? (
                    <>
                      {firstSentence}.{" "}
                      <span className="block text-[#4f1891] mt-1">
                        {secondPart}
                      </span>
                    </>
                  ) : (
                    data.headline
                  )}
                </h1>
                <p className="text-base sm:text-lg text-[#3d3833] font-medium leading-relaxed max-w-2xl">
                  {data.subheadline}
                </p>
              </div>

              <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#141210] bg-[#ffdf23] px-4 py-2.5 shadow-[4px_5px_0_#141210] text-sm font-bold text-[#141210]">
                <span>Farminix stands for</span>
                <strong className="zoff-font-display text-lg text-[#4f1891]">
                  Farm-to-Family Purity
                </strong>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link href="/products" className="zh-btn">
                  <span>Taste the difference</span>
                  <ArrowRight size={17} />
                </Link>
                <a
                  href="#founder-note"
                  className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-[#141210] bg-[#fff9dc] text-[#141210] font-bold text-sm shadow-[3px_4px_0_#141210] hover:bg-[#ffdf23] transition-colors"
                >
                  <span>Read the letter</span>
                </a>
              </div>
            </div>

            {/* 3 Overlapping Tilted Polaroids matching Zoff About hero */}
            <div className="lg:col-span-5">
              <div className="zabt-polaroids">
                <figure className="zabt-pol zabt-pol--a">
                  <Image
                    src={customHeroImage}
                    alt="Andhra Pradesh paddy fields"
                    width={520}
                    height={650}
                  />
                  <figcaption>our harvest</figcaption>
                </figure>
                <figure className="zabt-pol zabt-pol--b">
                  <Image
                    src="/sites/farminix/spices-collection.webp"
                    alt="Farminix spice collection"
                    width={520}
                    height={650}
                  />
                  <figcaption>pure spices</figcaption>
                </figure>
                <figure className="zabt-pol zabt-pol--c">
                  <Image
                    src="/sites/farminix/farminix_rice_front.webp"
                    alt="Farminix Family Choice Rice 26 Kg bag"
                    width={520}
                    height={650}
                    className="object-contain bg-[#f5efe4] p-2"
                  />
                  <figcaption>the family bag</figcaption>
                </figure>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Honey #ffe6a0 "Farminix in numbers" band */}
      <section className="bg-[#ffe6a0] border-y-2 border-[#141210] py-10 sm:py-12">
        <div className="store-container">
          <p className="zoff-font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#4f1891] mb-4 text-left">
            Farminix in numbers
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {NUMBERS.map((item) => (
              <div
                key={item.label}
                className="zp-sticker rounded-2xl bg-[#fbf7ee] p-5 text-center"
              >
                <strong className="zoff-font-display text-3xl sm:text-4xl text-[#4f1891] block leading-none">
                  {item.num}
                </strong>
                <span className="zoff-font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#141210]/80 mt-2 block">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Floating Cutouts "Everyday pantry" Showcase (Zoff #who-we-are parity) */}
      <section className="bg-[#f5efe4] py-12 sm:py-16">
        <div className="store-container text-left">
          <div className="max-w-2xl mb-8">
            <p className="zh-eyebrow zh-eyebrow--warm mb-2">Who we are</p>
            <h2 className="zh-retro">
              Guntur&apos;s direct <em>family pantry.</em>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {PANTRY_SHOWCASE.map((item, idx) => (
              <Link
                key={item.name}
                href={item.href}
                className={`zp-sticker rounded-3xl overflow-hidden flex flex-col bg-white ${
                  item.wide ? "md:col-span-3 md:flex-row" : ""
                }`}
              >
                <div
                  style={{ backgroundColor: item.bg }}
                  className={`flex items-center justify-center p-6 border-[#141210] ${
                    item.wide
                      ? "md:w-[42%] border-b-2 md:border-b-0 md:border-r-2 min-h-[240px]"
                      : "border-b-2 min-h-[210px]"
                  }`}
                >
                  <Image
                    src={item.cutout}
                    alt={item.name}
                    width={360}
                    height={520}
                    className={`zabt-cutout-float w-auto object-contain ${
                      item.wide ? "h-52 sm:h-60" : "h-44"
                    }`}
                    style={{ animationDelay: `${idx * -1.1}s` }}
                  />
                </div>
                <div className="p-6 flex flex-col justify-center gap-2.5 flex-1">
                  <span className="inline-flex w-fit rounded-full border-2 border-[#141210] bg-[#fbf7ee] px-3 py-1 zoff-font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#4f1891]">
                    {item.tag}
                  </span>
                  <h3
                    className={`zoff-font-display text-[#141210] leading-tight ${
                      item.wide ? "text-3xl sm:text-4xl" : "text-2xl"
                    }`}
                  >
                    {item.name}
                  </h3>
                  <p className="text-sm text-[#4a4640] leading-relaxed max-w-md">
                    {item.desc}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4f1891] mt-1">
                    <span>Explore pack</span>
                    <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sun-Yellow #ffdf23 Operating Philosophy Band */}
      <section className="bg-[#ffdf23] py-12 sm:py-16 border-y-2 border-[#141210]">
        <div className="store-container space-y-8 text-left">
          <div className="max-w-2xl space-y-2">
            <span className="zoff-font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#4f1891]">
              {data.philosophyTitle}
            </span>
            <h2 className="zh-retro text-[#141210] mt-1">
              {data.philosophySubtitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.philosophyPillars.map((pillar) => (
              <div
                key={pillar.title}
                className="zp-sticker p-6 bg-[#fbf7ee] rounded-2xl flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="zoff-font-mono text-[11px] font-bold uppercase tracking-wider text-[#4f1891]">
                    {pillar.tag}
                  </div>
                  <h3 className="zoff-font-display text-xl text-[#141210]">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#3d3833] leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
                <div className="pt-3 border-t border-dashed border-[#141210]/20 zoff-font-mono text-[11px] font-bold text-[#138a44]">
                  <span>{pillar.guarantee}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sky-Blue #53c4f3 Interactive "From source to pack" Accordion (Zoff .f2f parity) */}
      <section className="bg-[#53c4f3] border-b-2 border-[#141210] py-12 sm:py-16">
        <div className="store-container text-left">
          <div className="max-w-2xl space-y-2 mb-8">
            <span className="zoff-font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#173f89]">
              {data.processTitle}
            </span>
            <h2
              className="zoff-font-display text-3xl sm:text-5xl text-[#fff9dc]"
              style={{
                WebkitTextStroke: "0.016em #173f89",
                paintOrder: "stroke fill",
                textShadow: "0.04em 0.05em 0 #173f89",
              }}
            >
              From source to pack.
            </h2>
          </div>

          <div className="grid lg:grid-cols-[0.82fr_1.18fr] gap-8 items-stretch">
            <div className="hidden lg:block relative min-h-[360px] rounded-3xl border-2 border-[#141210] shadow-[6px_7px_0_#141210] overflow-hidden bg-[#fbf7ee]">
              {data.processSteps.map((step, idx) => {
                const art = stepCutouts[idx % stepCutouts.length];
                const isOn = activeStep === idx;
                return (
                  <div
                    key={step.step}
                    style={{ backgroundColor: art.color }}
                    className={`zabt-f2f-art ${isOn ? "is-on" : ""}`}
                  >
                    <Image
                      src={art.img}
                      alt={step.title}
                      width={340}
                      height={500}
                      className="h-52 w-auto object-contain drop-shadow-[0_14px_20px_rgba(20,18,16,0.22)]"
                    />
                    <span className="rounded-full border-2 border-[#141210] bg-[#fbf7ee] px-3 py-1 zoff-font-mono text-[10.5px] font-bold uppercase tracking-[0.16em]">
                      Step {step.step} · {art.tag}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="rounded-3xl border-2 border-[#141210] bg-[#fbf7ee] shadow-[6px_7px_0_#141210] overflow-hidden divide-y-2 divide-[#141210]/12">
              {data.processSteps.map((step, idx) => {
                const isOpen = activeStep === idx;
                return (
                  <div
                    key={step.step}
                    data-open={isOpen ? "true" : "false"}
                    onMouseEnter={() => setActiveStep(idx)}
                    className="zp-acc-item"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setActiveStep(idx)}
                      className="w-full px-6 py-5 grid grid-cols-[44px_1fr_34px] items-center gap-3 text-left cursor-pointer"
                    >
                      <span className="zoff-font-mono text-xs font-bold text-[#4f1891]">
                        {step.step}
                      </span>
                      <span className="zoff-font-display text-2xl sm:text-3xl text-[#141210]">
                        {step.title}
                      </span>
                      <span
                        className={`w-8 h-8 rounded-full border-2 border-[#141210] flex items-center justify-center transition-transform duration-300 ${
                          isOpen ? "rotate-45 bg-[#141210] text-[#ffdf23]" : "bg-white"
                        }`}
                      >
                        <Plus size={14} />
                      </span>
                    </button>
                    <div className="zp-acc-panel">
                      <div>
                        <p className="px-6 pb-5 pl-[68px] text-sm sm:text-base text-[#3d3833] leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Purple USP Ribbon */}
      <div className="usp-marquee select-none" aria-hidden="true">
        <div className="usp-marquee__track">
          {[0, 1].map((dup) => (
            <div key={dup} className="usp-marquee__group">
              {USP_RIBBON.map((label) => (
                <span key={`${dup}-${label}`} className="inline-flex items-center gap-8">
                  <span>{label}</span>
                  <span className="text-[#ffdf23]">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Sand-Cream Founder's Note (fixed single signature + clean pill) */}
      <section id="founder-note" className="bg-[#f5efe4] py-12 sm:py-16 scroll-mt-24">
        <div className="store-container">
          <div className="max-w-4xl mx-auto bg-white p-7 sm:p-12 rounded-3xl border-2 border-[#141210] shadow-[6px_8px_0_#141210] space-y-7 text-left">
            <div className="border-b border-dashed border-[#141210]/20 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="zoff-font-mono text-[11px] font-bold uppercase tracking-widest text-[#4f1891]">
                  {data.founderTitle}
                </span>
                <h2 className="zoff-font-display text-2xl sm:text-4xl text-[#141210] mt-1">
                  A Note from the Heart of Farminix
                </h2>
              </div>
              <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#ffdf23] border-2 border-[#141210] text-[#141210] zoff-font-mono text-[10.5px] font-bold whitespace-nowrap w-fit">
                Guntur · Direct from Mill
              </div>
            </div>

            <div className="space-y-5 text-sm sm:text-base text-[#3d3833] leading-relaxed">
              {data.founderLetter.split("\n\n").map((para, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? "font-bold text-[#141210] text-base sm:text-lg"
                      : ""
                  }
                >
                  {para}
                </p>
              ))}
              {data.founderQuote && (
                <blockquote className="p-5 rounded-2xl bg-[#f5efe4] border-l-4 border-[#4f1891] text-[#141210] font-semibold italic">
                  {data.founderQuote}
                </blockquote>
              )}
              {signoffBody.split("\n\n").map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="pt-6 border-t border-dashed border-[#141210]/20 space-y-1">
              <div className="text-sm font-bold text-[#141210]">
                With endless gratitude &amp; love,
              </div>
              <div className="zoff-font-hand text-3xl text-[#4f1891] font-bold">
                The Farminix Team
              </div>
              <div className="zoff-font-mono text-xs text-[#4a4640]">
                {data.companyAddress}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Glad You Asked FAQ Band */}
      <section className="bg-[#fbf7ee] border-t-2 border-[#141210] py-12 sm:py-16">
        <div className="store-container max-w-4xl text-left">
          <p className="zh-eyebrow zh-eyebrow--warm mb-2">Glad you asked</p>
          <h2 className="zh-retro mb-6">
            A few honest <em>answers.</em>
          </h2>
          <div className="space-y-3">
            {ABOUT_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  data-open={isOpen ? "true" : "false"}
                  className="zp-acc-item rounded-2xl border-2 border-[#141210] bg-white shadow-[4px_5px_0_#141210] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-bold text-sm sm:text-base text-[#141210] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <span
                      className={`w-8 h-8 rounded-full border-2 border-[#141210] flex items-center justify-center shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-45 bg-[#ffdf23]" : "bg-[#fbf7ee]"
                      }`}
                    >
                      <Plus size={15} />
                    </span>
                  </button>
                  <div className="zp-acc-panel">
                    <div>
                      <p className="px-5 pb-4 text-sm text-[#4a4640] leading-relaxed border-t border-dashed border-[#141210]/15 pt-3">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Royal Purple CTA Band */}
      <section className="bg-[#4f1891] border-t-2 border-[#141210] py-12 sm:py-16 text-[#fbf7ee] text-center">
        <div className="store-container">
          <div className="max-w-3xl mx-auto space-y-5">
            <h2 className="zoff-heading-cream text-3xl sm:text-5xl">
              {data.calloutTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#fbf7ee]/85 max-w-xl mx-auto">
              {data.calloutDesc}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/products" className="zh-btn--paper">
                <span>Shop the pantry</span>
                <ArrowRight size={17} />
              </Link>
              <Link
                href="/reach-out"
                className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-[#fff9dc] bg-transparent text-[#fff9dc] font-bold text-sm hover:bg-[#ffdf23] hover:text-[#141210] hover:border-[#141210] transition-colors"
              >
                <span>Talk to our team</span>
              </Link>
            </div>
            <div className="pt-6 border-t border-white/15 flex flex-wrap items-center justify-center gap-6 zoff-font-mono text-xs text-[#ffdf23]">
              <a
                href={`tel:${data.contactPhone}`}
                className="hover:underline font-bold"
              >
                {data.contactPhone}
              </a>
              <span className="text-white/40">•</span>
              <a
                href={`mailto:${data.contactEmail}`}
                className="hover:underline font-bold"
              >
                {data.contactEmail}
              </a>
              <span className="text-white/40">•</span>
              <span className="font-bold">{data.contactLocation}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
