"use client";

import type { LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Leaf,
  Plus,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import "@/lib/farminix/pages.css";
import { CUTOUT_IMAGES } from "@/lib/farminix/cutouts";

type RitualFilter = "all" | "morning" | "dal" | "snacking" | "cooking";

interface RitualCard {
  id: string;
  filterKey: Exclude<RitualFilter, "all">;
  eyebrow: string;
  title: string;
  subtitle: string;
  desc: string;
  benefit: string;
  href: string;
  cutout: string;
  bg: string;
  icon: LucideIcon;
  time: string;
  steps: string[];
  tags: string[];
}

const RITUALS: RitualCard[] = [
  {
    id: "golden-morning",
    filterKey: "morning",
    eyebrow: "Morning Ritual",
    title: "Golden Turmeric Milk",
    subtitle: "Start slow with pure, unblended haldi.",
    desc: "A warm cup of milk whisked with a pinch of vibrant Farminix Turmeric Powder and black pepper — zero artificial colour, pure everyday warmth.",
    benefit: "Pure Curcumin Richness",
    href: "/product/turmeric-powder",
    cutout: CUTOUT_IMAGES.turmeric,
    bg: "#fff3c4",
    icon: Sun,
    time: "5 min",
    tags: ["Turmeric", "Black Pepper", "Warm Milk"],
    steps: [
      "Warm 1 cup milk gently over low flame until steaming.",
      "Whisk in 1/2 tsp Farminix Turmeric Powder and a crack of black pepper.",
      "Simmer 3 minutes, sweeten lightly if preferred, and sip warm.",
    ],
  },
  {
    id: "everyday-protein",
    filterKey: "dal",
    eyebrow: "Lunch Staple",
    title: "Unpolished Farm Dal",
    subtitle: "Clean, slow-simmered family comfort.",
    desc: "Unpolished pulses cooked gently with jeera, haldi, and Guntur tadka — retaining natural fibre, earthy sweetness, and wholesome protein.",
    benefit: "Unpolished Pulses",
    href: "/products?category=Grocery",
    cutout: CUTOUT_IMAGES.dal,
    bg: "#d2f5df",
    icon: Leaf,
    time: "20 min",
    tags: ["Farm Dal", "Cumin", "Guntur Tadka"],
    steps: [
      "Rinse 1 cup unpolished dal twice and soak briefly for even softness.",
      "Cook with turmeric and water until creamy and tender.",
      "Finish with sizzling groundnut oil, cumin seeds, garlic, and curry leaves.",
    ],
  },
  {
    id: "evening-crunch",
    filterKey: "snacking",
    eyebrow: "4 PM Habit",
    title: "Handpicked Dry Fruits",
    subtitle: "Smart snacking straight from the pouch.",
    desc: "A small handful of crisp almonds, whole cashew nuts, sweet kishmish, and roasted pistachios — clean energy for busy afternoons.",
    benefit: "Whole Hand-Sorted Nuts",
    href: "/products?category=Dry%20Fruits",
    cutout: CUTOUT_IMAGES.dryFruits,
    bg: "#e4d5ff",
    icon: Sparkles,
    time: "1 min",
    tags: ["Almonds", "Cashews", "Kishmish"],
    steps: [
      "Portion a small handful of mixed nuts and raisins into a dry bowl.",
      "Pair with evening tea or soak almonds overnight for morning crunch.",
      "Reseal pouch tightly to lock crispness away from humidity.",
    ],
  },
  {
    id: "clean-cooking",
    filterKey: "cooking",
    eyebrow: "Daily Kitchen",
    title: "Cold-Pressed Groundnut Oil",
    subtitle: "Nutty aroma with zero harsh refining.",
    desc: "Everyday cooking oil that brings back the genuine aroma of homemade tadka, stir-fries, and pickles — clean and balanced.",
    benefit: "Traditional Press",
    href: "/product/groundnut-oil",
    cutout: CUTOUT_IMAGES.oil,
    bg: "#ffe8b6",
    icon: ShieldCheck,
    time: "Daily use",
    tags: ["Groundnut Oil", "Cold-Pressed", "Tadka"],
    steps: [
      "Warm 1–2 tbsp cold-pressed groundnut oil gently in a heavy pan.",
      "Temper mustard, cumin, and curry leaves until fragrant without smoking.",
      "Store bottled oil away from direct sunlight in a cool pantry shelf.",
    ],
  },
];

const FILTERS: { id: RitualFilter; label: string }[] = [
  { id: "all", label: "All rituals" },
  { id: "morning", label: "Morning care" },
  { id: "dal", label: "Everyday dal" },
  { id: "snacking", label: "4 PM snacking" },
  { id: "cooking", label: "Clean cooking" },
];

const VEDA_RIBBON = [
  "MORNING HALDI",
  "UNPOLISHED DAL",
  "DAILY DRY FRUITS",
  "COLD-PRESSED OIL",
  "A LITTLE EVERYDAY CARE",
];

const PANTRY_GUIDES = [
  {
    num: "01",
    title: "Pick your moment.",
    body: "Start with one everyday anchor — warm haldi milk at night, unpolished dal at lunch, or a handful of nuts at four.",
  },
  {
    num: "02",
    title: "Measure. Mix. Make.",
    body: "Honest staples need zero complicated tricks. Clean proportions and gentle heat let natural aroma shine.",
  },
  {
    num: "03",
    title: "Keep it sealed.",
    body: "Transfer weekly quantities to dry jars and reseal pouches tightly so Guntur freshness lasts.",
  },
];

const EXTRA_IDEAS = [
  {
    num: "01 / STIR & WARM",
    title: "One-minute haldi tadka",
    text: "Bloom a pinch of pure turmeric and cumin in warm groundnut oil before folding into hot steamed rice.",
    bg: "#f9dfc5",
    ink: "#783a20",
  },
  {
    num: "02 / SOAK & SIP",
    title: "Overnight soaked almonds",
    text: "Five crisp almonds soaked overnight in clean water make a simple, grounded morning start.",
    bg: "#e3d7ff",
    ink: "#4c2b6e",
  },
  {
    num: "03 / SIMMER SLOW",
    title: "Plain jeera dal comfort",
    text: "Soft unpolished dal finished only with ghee, roasted cumin, and a tiny squeeze of lime.",
    bg: "#d4efdd",
    ink: "#244d38",
  },
];

const QUIZ_QS = [
  {
    q: "When do you want a little extra care?",
    options: [
      { t: "Slow mornings or bedtime", pick: "golden-morning" },
      { t: "Midday family lunch", pick: "everyday-protein" },
      { t: "4 PM energy slump", pick: "evening-crunch" },
      { t: "Everyday cooking & tadka", pick: "clean-cooking" },
    ],
  },
  {
    q: "What matters most in that habit?",
    options: [
      { t: "Warmth and calm", pick: "golden-morning" },
      { t: "Wholesome protein & fibre", pick: "everyday-protein" },
      { t: "Zero-prep crunch", pick: "evening-crunch" },
      { t: "Authentic aroma in the pan", pick: "clean-cooking" },
    ],
  },
  {
    q: "How much time do you have?",
    options: [
      { t: "5 quiet minutes", pick: "golden-morning" },
      { t: "20 min stovetop meal", pick: "everyday-protein" },
      { t: "Grab in 1 minute", pick: "evening-crunch" },
      { t: "Already cooking dinner", pick: "clean-cooking" },
    ],
  },
];

const VEDA_FAQS = [
  {
    q: "Are these regular everyday kitchen ingredients?",
    a: "Yes — every ritual uses honest Farminix pantry staples: pure turmeric, unpolished dal, whole dry fruits, and cold-pressed groundnut oil with zero synthetic colours or fillers.",
  },
  {
    q: "When will spices, dal, oils, and dry fruits open for direct checkout?",
    a: "Farminix Family Choice Rice (26 Kg) is live for checkout now. These everyday essentials are currently preview listings while pack weights and verified pricing are finalized.",
  },
  {
    q: "How should I store haldi and dry fruits in Guntur humidity?",
    a: "Keep pouches sealed tightly away from steam and sunlight, and always scoop spice powders with a clean, dry spoon.",
  },
];

export function EssentialsView() {
  const [filter, setFilter] = useState<RitualFilter>("all");
  const [activeRitual, setActiveRitual] = useState<RitualCard | null>(null);
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [quizDone, setQuizDone] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveRitual(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const visibleRituals =
    filter === "all" ? RITUALS : RITUALS.filter((r) => r.filterKey === filter);

  const quizMatch = (() => {
    const counts: Record<string, number> = {};
    for (const id of answers) counts[id] = (counts[id] || 0) + 1;
    let bestId = RITUALS[0].id;
    let max = -1;
    for (const r of RITUALS) {
      if ((counts[r.id] || 0) > max) {
        max = counts[r.id] || 0;
        bestId = r.id;
      }
    }
    return RITUALS.find((r) => r.id === bestId) || RITUALS[0];
  })();

  return (
    <div className="zved min-h-screen bg-[#fbf7ee]">
      {/* Exact Zoff Deep Forest-Green #2e774c Veda Hero */}
      <section className="bg-[#2e774c] text-[#fff9dc] py-12 sm:py-16 lg:py-20 overflow-hidden">
        <div className="store-container">
          <div className="grid lg:grid-cols-[1.06fr_0.94fr] gap-10 lg:gap-14 items-center">
            <div className="space-y-4 text-left">
              <p className="zoff-font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#ffdf23]">
                Farminix Essentials
              </p>
              <h1
                className="zoff-font-display text-[clamp(42px,5.8vw,78px)] leading-[0.94] tracking-[0.005em] text-[#fff9dc]"
                style={{
                  textShadow: "0.04em 0.05em 0 #153e29",
                }}
              >
                Small rituals.
                <span className="block mt-1">
                  <span className="text-[#ffdf23]">Everyday</span> care.
                </span>
              </h1>
              <p className="text-[16px] sm:text-[18px] text-[#fff9dc]/90 leading-[1.55] max-w-[46ch]">
                The haldi in warm milk. The unpolished dal at lunch. The handful
                of nuts at four. Bring back simple comfort, one honest Guntur
                staple at a time.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a href="#rituals-grid" className="zh-btn">
                  <span>Find your ritual</span>
                  <ArrowRight size={17} />
                </a>
                <a
                  href="#ritual-quiz"
                  className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-[12px] border-2 border-[#141210] bg-[#fbf7ee] text-[#141210] font-bold text-sm shadow-[3px_4px_0_#141210] hover:bg-[#ffdf23] transition-colors"
                >
                  <span>Help me choose</span>
                  <ArrowUpRight size={16} />
                </a>
              </div>
              <p className="zoff-font-hand text-[26px] text-[#fff9dc]/95 pt-1">
                A little care, the way we remember.
              </p>
            </div>

            {/* Right Framed Hero Visual with Transparent Cutout & Unclipped Yellow Sticker */}
            <div className="relative max-w-[440px] w-full mx-auto lg:ml-auto pb-8 sm:pb-6 pr-2 sm:pr-5">
              <div className="aspect-square rounded-3xl border-[3px] border-[#fbf7ee] bg-[#21b4d8] shadow-[8px_8px_0_#153e29] overflow-hidden relative flex items-center justify-center p-6">
                <div
                  className="w-[74%] aspect-square rounded-full bg-[#ffdf23] border-2 border-[#141210] absolute"
                  aria-hidden="true"
                />
                <Image
                  src={CUTOUT_IMAGES.turmeric}
                  alt="Farminix Turmeric Powder pure kitchen essential"
                  width={330}
                  height={507}
                  priority
                  className="zved-cutout relative z-10 h-[78%] w-auto object-contain"
                />
              </div>

              <div className="relative sm:absolute z-20 -mt-10 ml-auto mr-1 sm:mt-0 sm:bottom-0 sm:right-0 rounded-2xl border-2 border-[#141210] bg-[#ffdf23] px-4 py-3 -rotate-3 shadow-[5px_6px_0_#141210] text-left max-w-[235px]">
                <span className="zoff-font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#141210]/75 block">
                  Meet Farminix
                </span>
                <p className="zoff-font-display text-[20px] text-[#141210] leading-tight mt-0.5">
                  Pure staples. One honest pantry.
                </p>
                <a
                  href="#rituals-grid"
                  className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#141210] underline mt-1.5"
                >
                  <span>Explore rituals</span>
                  <ArrowUpRight size={12} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bold Yellow Scrolling Marquee */}
      <div
        className="overflow-hidden bg-[#ffdf23] text-[#141210] border-y-2 border-[#141210] py-3 select-none"
        aria-hidden="true"
      >
        <div className="usp-marquee__track">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="flex items-center gap-8 pr-8 whitespace-nowrap zoff-font-display text-lg tracking-[0.01em]"
            >
              {VEDA_RIBBON.map((item) => (
                <span key={`${dup}-${item}`} className="inline-flex items-center gap-8">
                  <span>{item}</span>
                  <span className="text-[#4f1891]">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Filterable Ritual Cards with Clean Transparent Cutouts */}
      <section id="rituals-grid" className="py-12 sm:py-16 scroll-mt-24">
        <div className="store-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 text-left">
            <div>
              <p className="zh-eyebrow zh-eyebrow--warm mb-2">Daily habits</p>
              <h2 className="zh-retro">
                What feels like <em>care today?</em>
              </h2>
            </div>
            <p className="text-sm text-[#4a4640] max-w-xs">
              Filter by moment or tap any card to see quick proportions and
              steps.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f.id)}
                  className={`px-4 py-2 rounded-full border-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#153e29] border-[#153e29] text-[#fff6d6]"
                      : "bg-white border-[#9fa693] text-[#141210] hover:bg-[#e9eddf]"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="grid md:grid-cols-2 gap-5 lg:gap-6">
            {visibleRituals.map((item, idx) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.id}
                  className="zp-sticker rounded-3xl bg-white overflow-hidden grid sm:grid-cols-[0.42fr_0.58fr]"
                >
                  <div
                    style={{ backgroundColor: item.bg }}
                    className="p-6 flex items-center justify-center min-h-[210px] border-b-2 sm:border-b-0 sm:border-r-2 border-[#141210]"
                  >
                    <Image
                      src={item.cutout}
                      alt={item.title}
                      width={330}
                      height={507}
                      className="zved-cutout h-[165px] sm:h-[185px] w-auto object-contain"
                      style={{ animationDelay: `${idx * -1.2}s` }}
                    />
                  </div>
                  <div className="p-5 sm:p-6 flex flex-col justify-between gap-3 text-left">
                    <div>
                      <span className="inline-flex items-center gap-1.5 zoff-font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#138a44]">
                        <Icon size={13} />
                        {item.eyebrow} · {item.time}
                      </span>
                      <h3 className="zoff-font-display text-[26px] text-[#141210] leading-tight mt-1">
                        {item.title}
                      </h3>
                      <p className="text-sm font-semibold text-[#4f1891] mt-0.5">
                        {item.subtitle}
                      </p>
                      <p className="text-[14px] text-[#4a4640] leading-relaxed mt-2">
                        {item.desc}
                      </p>
                      <ul className="flex flex-wrap gap-1.5 mt-3">
                        {item.tags.map((t) => (
                          <li
                            key={t}
                            className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-[#141210]/30 bg-[#fbf7ee]"
                          >
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-dashed border-[#141210]/20">
                      <button
                        type="button"
                        onClick={() => setActiveRitual(item)}
                        className="rounded-lg bg-[#153e29] text-[#fff9dc] px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#4f1891] transition-colors cursor-pointer"
                      >
                        <span>Explore ritual</span>
                        <ArrowRight size={13} />
                      </button>
                      <Link
                        href={item.href}
                        className="zoff-font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#141210] underline"
                      >
                        View pack
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Make It Your Ritual 3-Step Strip */}
      <section className="bg-[#eeeee1] border-y border-[#d4d5c6] py-12">
        <div className="store-container grid lg:grid-cols-[0.8fr_2.2fr] gap-8 items-start text-left">
          <h2 className="zoff-font-display text-4xl text-[#141210] leading-tight">
            Make it your <span className="text-[#2e774c]">ritual.</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {PANTRY_GUIDES.map((g) => (
              <div key={g.num}>
                <span className="w-10 h-10 rounded-full bg-[#ffdf23] border-2 border-[#141210] flex items-center justify-center zoff-font-mono text-xs font-bold mb-3">
                  {g.num}
                </span>
                <h3 className="zoff-font-display text-2xl text-[#141210]">
                  {g.title}
                </h3>
                <p className="text-sm text-[#4a4640] leading-relaxed mt-1.5">
                  {g.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Beyond the Cup: 3 Pastel Idea Tiles */}
      <section className="py-12 sm:py-16">
        <div className="store-container text-left">
          <p className="zh-eyebrow zh-eyebrow--warm mb-2">Beyond the jar</p>
          <h2 className="zh-retro mb-8">
            Same staples. <em>A few delicious surprises.</em>
          </h2>
          <div className="grid md:grid-cols-3 gap-5">
            {EXTRA_IDEAS.map((idea) => (
              <div
                key={idea.num}
                style={{ backgroundColor: idea.bg, color: idea.ink, borderColor: idea.ink, boxShadow: `5px 6px 0 ${idea.ink}` }}
                className="rounded-3xl border-2 p-6 flex flex-col justify-between min-h-[210px] hover:-translate-y-1 transition-transform"
              >
                <div>
                  <span className="zoff-font-mono text-[10px] font-bold uppercase tracking-[0.14em] block mb-5">
                    {idea.num}
                  </span>
                  <h3 className="zoff-font-display text-[28px] leading-tight">
                    {idea.title}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed mt-4 opacity-90">
                  {idea.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lavender Interactive 3-Question Ritual Quiz (Zoff Veda signature) */}
      <section
        id="ritual-quiz"
        className="bg-[#e3d7ff] border-y-2 border-[#4c2b6e] py-14 sm:py-16 text-[#3e245e] scroll-mt-24"
      >
        <div className="store-container grid lg:grid-cols-[0.95fr_1.05fr] gap-10 items-center text-left">
          <div className="space-y-3">
            <span className="zoff-font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#4c2b6e]">
              30-second finder
            </span>
            <h2 className="zoff-font-display text-4xl sm:text-6xl leading-[0.98] text-[#3e245e]">
              Which ritual is <span className="text-[#7e458f]">yours?</span>
            </h2>
            <p className="text-base text-[#3e245e]/85 max-w-md leading-relaxed">
              Answer three quick questions and we will point you to the honest
              Farminix staple that fits your day best.
            </p>
          </div>

          <div className="rounded-3xl border-2 border-[#4c2b6e] bg-[#fcf9ff] p-6 sm:p-7 shadow-[6px_7px_0_#4c2b6e]">
            {!quizDone ? (
              <div>
                <div className="flex items-center justify-between gap-2 mb-5 zoff-font-mono text-[10.5px] font-bold uppercase tracking-wider">
                  <span>
                    Question {quizStep + 1} of {QUIZ_QS.length}
                  </span>
                  <span className="flex gap-1.5">
                    {QUIZ_QS.map((_, i) => (
                      <i
                        key={i}
                        className={`block w-7 h-1.5 rounded-full ${
                          i <= quizStep ? "bg-[#4f1891]" : "bg-[#ddd3e7]"
                        }`}
                      />
                    ))}
                  </span>
                </div>
                <h3 className="zoff-font-display text-2xl sm:text-3xl text-[#141210] mb-5">
                  {QUIZ_QS[quizStep].q}
                </h3>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {QUIZ_QS[quizStep].options.map((opt) => {
                    const selected = answers[quizStep] === opt.pick;
                    return (
                      <button
                        key={opt.t}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          const next = [...answers];
                          next[quizStep] = opt.pick;
                          setAnswers(next);
                        }}
                        className={`rounded-xl border-2 p-3 text-left text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#4c2b6e] border-[#4c2b6e] text-white"
                            : "bg-white border-[#ad9bbe] text-[#3e245e] hover:bg-[#eee5f7]"
                        }`}
                      >
                        {opt.t}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between mt-6">
                  <button
                    type="button"
                    disabled={quizStep === 0}
                    onClick={() => setQuizStep((s) => Math.max(0, s - 1))}
                    className="text-xs font-bold text-[#4c2b6e] disabled:opacity-35 cursor-pointer"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    disabled={!answers[quizStep]}
                    onClick={() => {
                      if (quizStep === QUIZ_QS.length - 1) {
                        setQuizDone(true);
                      } else {
                        setQuizStep((s) => s + 1);
                      }
                    }}
                    className="rounded-xl bg-[#4c2b6e] text-white px-5 py-2.5 text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    {quizStep === QUIZ_QS.length - 1 ? "See my match →" : "Next →"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <span className="zoff-font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#138a44]">
                  Your match ✓
                </span>
                <div className="flex items-center gap-4">
                  <div
                    style={{ backgroundColor: quizMatch.bg }}
                    className="w-24 h-24 rounded-2xl border-2 border-[#141210] p-2 shrink-0 flex items-center justify-center"
                  >
                    <Image
                      src={quizMatch.cutout}
                      alt={quizMatch.title}
                      width={200}
                      height={260}
                      className="h-full w-auto object-contain"
                    />
                  </div>
                  <div>
                    <h3 className="zoff-font-display text-2xl sm:text-3xl text-[#141210]">
                      {quizMatch.title}
                    </h3>
                    <p className="text-sm text-[#4a4640] mt-1">
                      {quizMatch.desc}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveRitual(quizMatch)}
                    className="rounded-xl bg-[#4c2b6e] text-white px-4 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    Explore {quizMatch.title} →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuizStep(0);
                      setAnswers([]);
                      setQuizDone(false);
                    }}
                    className="text-xs font-bold underline cursor-pointer"
                  >
                    Start over
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Honest FAQ Accordion */}
      <section className="py-12 sm:py-16">
        <div className="store-container grid lg:grid-cols-[0.85fr_1.15fr] gap-8 text-left">
          <div>
            <p className="zh-eyebrow zh-eyebrow--warm mb-2">Questions</p>
            <h2 className="zh-retro">
              Good questions. <em>Honest answers.</em>
            </h2>
          </div>
          <div className="space-y-3">
            {VEDA_FAQS.map((item, idx) => {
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
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-bold text-sm text-[#141210] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <span
                      className={`w-7 h-7 rounded-full border-2 border-[#141210] flex items-center justify-center shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-45 bg-[#ffdf23]" : "bg-[#fbf7ee]"
                      }`}
                    >
                      <Plus size={14} />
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

      {/* Closing Forest-Green CTA Banner */}
      <section className="bg-[#2e774c] border-t-2 border-[#141210] py-12 sm:py-16 text-[#fff9dc] text-center">
        <div className="store-container space-y-4">
          <p className="zoff-font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#ffdf23]">
            Back to your pantry
          </p>
          <h2 className="zoff-font-display text-3xl sm:text-5xl">
            Familiar ingredients.{" "}
            <span className="text-[#ffdf23]">Honest care.</span>
          </h2>
          <div className="pt-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 min-h-[50px] px-6 rounded-xl border-2 border-[#141210] bg-[#ffdf23] text-[#141210] font-bold text-sm shadow-[4px_5px_0_#141210] hover:bg-white transition-colors"
            >
              <span>Shop all staples</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Ritual Detail Modal — portaled to body so z-[110] covers sticky header */}
      {activeRitual &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeRitual.title}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4"
            onClick={() => setActiveRitual(null)}
          >
            <div
              className="w-full max-w-xl max-h-[86vh] overflow-y-auto rounded-3xl border-[3px] border-[#141210] bg-[#fbf7ee] shadow-[8px_10px_0_#141210] text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{ backgroundColor: activeRitual.bg }}
                className="p-6 border-b-2 border-[#141210] flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <Image
                    src={activeRitual.cutout}
                    alt={activeRitual.title}
                    width={180}
                    height={240}
                    className="h-24 w-auto object-contain shrink-0 drop-shadow-[0_10px_14px_rgba(20,18,16,0.2)]"
                  />
                  <div>
                    <span className="zoff-font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#153e29]">
                      {activeRitual.eyebrow} · {activeRitual.time}
                    </span>
                    <h2 className="zoff-font-display text-2xl sm:text-3xl text-[#141210]">
                      {activeRitual.title}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close ritual"
                  onClick={() => setActiveRitual(null)}
                  className="zh-icon-btn shrink-0"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <p className="text-sm text-[#3d3833] leading-relaxed">
                  {activeRitual.desc}
                </p>
                <ol className="space-y-2.5">
                  {activeRitual.steps.map((st, i) => (
                    <li
                      key={st}
                      className="flex items-start gap-3 rounded-xl bg-white border border-[#e4dcc9] p-3 text-sm text-[#141210]"
                    >
                      <span className="zoff-font-mono text-[11px] font-bold w-6 h-6 rounded-full bg-[#2e774c] text-white flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{st}</span>
                    </li>
                  ))}
                </ol>
                <Link
                  href={activeRitual.href}
                  onClick={() => setActiveRitual(null)}
                  className="zh-btn"
                >
                  <span>View product</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
