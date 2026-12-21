"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChefHat, Clock, Play, Users, X } from "lucide-react";
import "@/lib/farminix/pages.css";
import { CUTOUT_IMAGES } from "@/lib/farminix/cutouts";

type RecipeCategory = "All" | "Rice" | "Spices" | "Drinks";

interface RecipeItem {
  id: string;
  category: Exclude<RecipeCategory, "All">;
  title: string;
  time: string;
  serves: string;
  starStaple: string;
  image: string;
  isCutout?: boolean;
  cardBg?: string;
  productHref: string;
  productLabel: string;
  ingredients: string[];
  steps: string[];
}

const RECIPES: RecipeItem[] = [
  {
    id: "everyday-pulao",
    category: "Rice",
    title: "Fluffy Everyday Veg Pulao",
    time: "25 min",
    serves: "4",
    starStaple: "Family Choice Rice",
    image: "/sites/farminix/intro-rice-bowl.webp",
    productHref: "/product/farminix-family-choice-rice",
    productLabel: "Shop Family Choice Rice",
    ingredients: [
      "2 cups Farminix Family Choice Rice (rinsed & soaked 20 min)",
      "2 tbsp cold-pressed groundnut oil or ghee",
      "2 green cardamom pods, 3 cloves, 1 tsp cumin seeds",
      "1 sliced onion, mixed seasonal vegetables, salt & 4 cups water",
    ],
    steps: [
      "Warm groundnut oil in a heavy pot. Add cardamom pods, cloves, and cumin until fragrant.",
      "Sauté sliced onion and vegetables for 3–4 minutes until lightly golden.",
      "Fold in drained rice gently with salt and pour in warm water.",
      "Simmer covered on low heat until tender, rest 5 minutes, and fluff softly with a fork.",
    ],
  },
  {
    id: "guntur-tadka-dal",
    category: "Spices",
    title: "Fiery Guntur Tadka Dal",
    time: "20 min",
    serves: "4",
    starStaple: "Red Chilly & Dal",
    image: "/sites/farminix/intro-chilly.webp",
    productHref: "/product/red-chilly-powder",
    productLabel: "View Red Chilly Powder",
    ingredients: [
      "1 cup unpolished Farm Dal (toor dal)",
      "1/2 tsp Farminix Turmeric Powder",
      "1 tsp Farminix Red Chilly Powder",
      "1 tsp cumin seeds, garlic cloves, curry leaves & groundnut oil",
    ],
    steps: [
      "Pressure-cook rinsed dal with turmeric powder and water until creamy and soft.",
      "Heat groundnut oil in a small tadka pan; crackle cumin seeds, garlic, and curry leaves.",
      "Take pan off flame for 5 seconds, stir in Red Chilly Powder so it blooms bright red.",
      "Pour sizzling tadka straight over hot dal and serve alongside fluffy steamed rice.",
    ],
  },
  {
    id: "aromatic-spice-mix",
    category: "Spices",
    title: "Home-Ground Pulao Masala",
    time: "15 min",
    serves: "8 tbsp",
    starStaple: "Whole Spices",
    image: "/sites/farminix/intro-masala-bowl.webp",
    productHref: "/products?category=Spices",
    productLabel: "Explore whole spices",
    ingredients: [
      "2 tbsp whole cumin seeds",
      "8 green cardamom pods",
      "6 whole cloves",
      "1 tsp Farminix Coriander Powder & pinch of turmeric",
    ],
    steps: [
      "Dry-roast cumin, cardamom pods, and cloves on low heat for 60 seconds until aromatic.",
      "Cool completely on a dry plate so moisture does not trap inside.",
      "Grind coarsely with coriander powder and turmeric in a clean dry mixer jar.",
      "Store airtight and use 1 teaspoon per pot of rice, curry, or dal tadka.",
    ],
  },
  {
    id: "golden-milk",
    category: "Drinks",
    title: "Warm Turmeric Golden Milk",
    time: "10 min",
    serves: "2",
    starStaple: "Turmeric Powder",
    image: CUTOUT_IMAGES.turmeric,
    isCutout: true,
    cardBg: "#ffe89c",
    productHref: "/product/turmeric-powder",
    productLabel: "View Turmeric Powder",
    ingredients: [
      "2 cups milk (dairy or plant milk)",
      "1/2 tsp Farminix Turmeric Powder",
      "1 crushed green cardamom pod",
      "Pinch of black pepper & jaggery/honey to taste",
    ],
    steps: [
      "Warm milk gently with crushed cardamom pod over medium-low heat.",
      "Whisk in pure turmeric powder and black pepper until smooth and golden.",
      "Simmer gently for 4 minutes without boiling over.",
      "Strain into mugs, sweeten lightly, and enjoy warm.",
    ],
  },
];

const CATEGORIES: RecipeCategory[] = ["All", "Rice", "Spices", "Drinks"];

export function RecipesView() {
  const [selected, setSelected] = useState<RecipeItem | null>(null);
  const [category, setCategory] = useState<RecipeCategory>("All");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const visible =
    category === "All"
      ? RECIPES
      : RECIPES.filter((r) => r.category === category);

  return (
    <div className="zrec min-h-screen bg-[#fbf7ee]">
      {/* Compact Royal Purple Hero matching Zoff Recipe Video banner structure */}
      <section className="bg-[#4f1891] text-[#fff9dc] border-b-[3px] border-[#141210] py-10 sm:py-14">
        <div className="store-container">
          <nav className="zoff-font-mono text-[11px] uppercase tracking-[0.16em] text-[#fff9dc]/75 mb-4 text-left">
            <Link href="/" className="hover:underline">
              Home
            </Link>{" "}
            / <span>Recipes</span>
          </nav>

          <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-12 items-center">
            <div className="text-left space-y-4">
              <p className="inline-flex items-center gap-2 zoff-font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#ffdf23]">
                <ChefHat size={15} />
                Farminix Kitchen
              </p>
              <h1
                className="zoff-font-display text-[clamp(40px,5.6vw,74px)] leading-[0.96] text-[#fff9dc]"
                style={{
                  WebkitTextStroke: "0.018em #141210",
                  paintOrder: "stroke fill",
                  textShadow:
                    "0.025em 0.03em 0 #240c42, 0.055em 0.065em 0 #141210",
                }}
              >
                Cook it. Plate it.{" "}
                <span className="text-[#ffdf23] block">Celebrate it.</span>
              </h1>
              <p className="text-[16px] sm:text-[18px] text-[#fff9dc]/88 max-w-[46ch] leading-[1.55]">
                Simple, tested kitchen recipes built around honest Guntur rice,
                pure spices, unpolished dal, and cold-pressed oils.
              </p>
            </div>
            <div className="max-w-[300px] w-full mx-auto lg:ml-auto">
              <div className="aspect-[4/5] rounded-3xl border-[3px] border-[#fff9dc] bg-[#ffdf23] overflow-hidden shadow-[7px_8px_0_#141210]">
                <Image
                  src="/sites/farminix/chef-spotlight.webp"
                  alt="Farminix home chef spotlight"
                  width={760}
                  height={895}
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cook Along Section + Filter Pills + Neo-brutalist Recipe Cards */}
      <section className="py-12 sm:py-16">
        <div className="store-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 text-left">
            <div>
              <p className="zh-eyebrow zh-eyebrow--warm mb-1.5">Cook along</p>
              <h2 className="zh-retro">Recipes</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(cat)}
                    className={`px-4 py-2 rounded-full border-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#4f1891] border-[#141210] text-[#fff9dc] shadow-[3px_3px_0_#141210]"
                        : "bg-white border-[#141210]/20 text-[#141210] hover:border-[#141210]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visible.map((r) => (
              <article
                key={r.id}
                onClick={() => setSelected(r)}
                className="zrec-card cursor-pointer rounded-2xl border-2 border-[#4f1891] bg-[#fffaf0] shadow-[4px_5px_0_#370f6b] overflow-hidden flex flex-col text-left hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[6px_7px_0_#370f6b] transition-all"
              >
                <div
                  style={r.cardBg ? { backgroundColor: r.cardBg } : undefined}
                  className="relative aspect-[4/3] bg-[#ede4d2] overflow-hidden border-b-2 border-[#4f1891]/20 flex items-center justify-center"
                >
                  {r.isCutout ? (
                    <Image
                      src={r.image}
                      alt={r.title}
                      width={330}
                      height={507}
                      className="h-[82%] w-auto object-contain drop-shadow-[0_12px_16px_rgba(20,18,16,0.22)]"
                    />
                  ) : (
                    <Image
                      src={r.image}
                      alt={r.title}
                      width={480}
                      height={360}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <span
                    className={`zrec-play absolute ${
                      r.isCutout ? "bottom-3 right-3 !w-10 !h-10" : "inset-0 m-auto"
                    }`}
                    aria-hidden="true"
                  >
                    <Play size={r.isCutout ? 16 : 20} className="fill-current ml-0.5" />
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <span className="zoff-font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4f1891]">
                      {r.starStaple}
                    </span>
                    <h3 className="text-[18px] font-bold text-[#141210] leading-snug mt-0.5">
                      {r.title}
                    </h3>
                    <div className="flex items-center gap-3 mt-2 text-xs text-[#4a4640]">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={12} />
                        {r.time}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users size={12} />
                        {r.serves}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelected(r);
                    }}
                    className="pt-2 border-t border-dashed border-[#141210]/15 zoff-font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#141210] hover:text-[#4f1891] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>View recipe</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Recipe Drawer / Modal — portaled to body so z-[110] dims sticky navbar */}
      {selected &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4"
            onClick={() => setSelected(null)}
          >
            <div
              className="w-full max-w-xl max-h-[86vh] overflow-y-auto rounded-3xl border-[3px] border-[#141210] bg-[#fbf7ee] shadow-[8px_10px_0_#141210] text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 p-5 sm:p-6 border-b border-[#e4dcc9]">
                <div>
                  <span className="zoff-font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#4f1891] font-semibold">
                    {selected.starStaple} · {selected.time} · Serves{" "}
                    {selected.serves}
                  </span>
                  <h2 className="zoff-font-display text-2xl sm:text-3xl text-[#141210] leading-snug mt-1">
                    {selected.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close recipe"
                  className="zh-icon-btn shrink-0"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="p-5 sm:p-6 space-y-5">
                <div>
                  <h3 className="zoff-font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#141210] mb-2">
                    Ingredients
                  </h3>
                  <ul className="space-y-1.5 text-[14px] text-[#3d3833] list-disc pl-5">
                    {selected.ingredients.map((ing) => (
                      <li key={ing}>{ing}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="zoff-font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#141210] mb-2">
                    Method
                  </h3>
                  <ol className="space-y-2">
                    {selected.steps.map((st, i) => (
                      <li
                        key={st}
                        className="flex items-start gap-3 rounded-xl bg-white border border-[#e4dcc9] p-3 text-[14px] text-[#141210]"
                      >
                        <span className="zoff-font-mono text-[11px] font-bold w-6 h-6 rounded-full bg-[#4f1891] text-white flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span className="leading-relaxed">{st}</span>
                      </li>
                    ))}
                  </ol>
                </div>
                <Link
                  href={selected.productHref}
                  onClick={() => setSelected(null)}
                  className="zh-btn"
                >
                  <span>{selected.productLabel}</span>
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
