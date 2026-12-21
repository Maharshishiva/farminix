"use client";

import type { FormEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Heart,
  LayoutGrid,
  List,
  Plus,
  Search,
  Shuffle,
  X,
} from "lucide-react";
import "@/lib/farminix/pages.css";
import { CUTOUT_IMAGES, getProductCutout } from "@/lib/farminix/cutouts";
import { customerApi } from "@/lib/farminix/customerApi";
import { slugifyProduct } from "@/lib/farminix/utils";
import { FallbackImage } from "./FallbackImage";
import { useStore } from "./StoreContext";

interface JournalPost {
  id: string;
  num: string;
  category: "Know Your Grain" | "Know Your Spice" | "Storage Guide" | "Farm Story";
  readMinutes: number;
  readTime: string;
  title: string;
  excerpt: string;
  image: string;
  isCutout?: boolean;
  wellBg?: string;
  productHref: string;
  productLabel: string;
  points: string[];
}

const JOURNAL_POSTS: JournalPost[] = [
  {
    id: "rice-fluffing",
    num: "01",
    category: "Know Your Grain",
    readMinutes: 3,
    readTime: "3 min read",
    title: "Family Choice Rice: soaking time, water ratio & open-pot fluffing",
    excerpt:
      "Get separate, light, aromatic grains every single day using aged, Sortex-cleaned 26 Kg Family Choice Rice.",
    image: "/sites/farminix/intro-rice-bowl.webp",
    productHref: "/product/farminix-family-choice-rice",
    productLabel: "View Family Choice Rice",
    points: [
      "Rinse gently 2–3 times until the water runs mostly clear without scrubbing the grains.",
      "Soak for 20 minutes before cooking — this helps the grain elongate evenly without splitting.",
      "Use a 1 : 2 rice-to-water ratio for open-pot fluffing or 1 : 1.75 in a pressure cooker.",
      "Rest covered for 5 minutes after switching off the flame, then fluff gently with a fork.",
    ],
  },
  {
    id: "guntur-chilly",
    num: "02",
    category: "Know Your Spice",
    readMinutes: 2,
    readTime: "2 min read",
    title: "Guntur Red Chilly Powder: sun-dried colour & balanced pungency",
    excerpt:
      "Why Guntur chillies deliver deep natural crimson colour and clean warmth without artificial dye.",
    image: "/sites/farminix/intro-chilly.webp",
    productHref: "/product/red-chilly-powder",
    productLabel: "View Red Chilly Powder",
    points: [
      "Sun-dried in the bright Andhra climate so moisture drops cleanly before milling.",
      "Rich natural capsanthin pigments give curries vibrant red colour without added dye.",
      "Bloom gently in warm oil off direct high heat to release deep smoky flavour.",
      "Store in an airtight glass jar away from stove steam to protect aroma.",
    ],
  },
  {
    id: "turmeric-purity",
    num: "03",
    category: "Know Your Spice",
    readMinutes: 3,
    readTime: "3 min read",
    title: "Turmeric powder: daily uses and why grinding purity matters",
    excerpt:
      "A pinch of honest haldi transforms dals, rice, tadkas, and warm night milk — here is what to look for.",
    image: CUTOUT_IMAGES.turmeric,
    isCutout: true,
    wellBg: "#fff0a7",
    productHref: "/product/turmeric-powder",
    productLabel: "View Turmeric Powder",
    points: [
      "Pure turmeric smells warm, earthy, and slightly peppery the moment you open the pouch.",
      "Unadulterated haldi leaves a crisp golden tint in warm water instead of chalky residue.",
      "Add early during sautéing so its fat-soluble goodness blends smoothly into your dish.",
      "Pair with a crack of black pepper in golden milk for classic everyday comfort.",
    ],
  },
  {
    id: "moisture-storage",
    num: "04",
    category: "Storage Guide",
    readMinutes: 2,
    readTime: "2 min read",
    title: "Moisture-lock storage: keeping 26 Kg rice & whole spices fragrant",
    excerpt:
      "Simple kitchen habits that keep grains crisp, bug-free, and full of natural aroma across every season.",
    image: CUTOUT_IMAGES.rice,
    isCutout: true,
    wellBg: "#e4d5ff",
    productHref: "/product/farminix-family-choice-rice",
    productLabel: "Shop 26 Kg Rice Bag",
    points: [
      "Keep your 26 Kg bag raised slightly off cool damp floors on a dry wooden or plastic rack.",
      "Transfer weekly rice quantities into an airtight steel or BPA-free drum for daily scooping.",
      "Always use a dry spoon when scooping spice powders to avoid clumping.",
      "Reseal pouches firmly after every use and store away from direct sunlight.",
    ],
  },
  {
    id: "guntur-sourcing",
    num: "05",
    category: "Farm Story",
    readMinutes: 4,
    readTime: "4 min read",
    title: "From Krishna-Godavari fields to Gorantla: our Sortex journey",
    excerpt:
      "Inside how Farminix partners with local paddy families and skips synthetic polishing agents.",
    image: "/sites/farminix/home-farm-hero.webp",
    productHref: "/about",
    productLabel: "Read our full story",
    points: [
      "Sourced directly from trusted Andhra Pradesh harvests with transparent mill origins.",
      "Optical Sortex cleaning removes impurities, husks, and discoloured grains.",
      "Natural aging lowers excess starch stickiness so cooked rice turns out light and fluffy.",
      "Packed in durable 26 Kg moisture-lock bags directly from Guntur.",
    ],
  },
  {
    id: "whole-spices-aroma",
    num: "06",
    category: "Know Your Spice",
    readMinutes: 3,
    readTime: "3 min read",
    title: "Cardamom, Cloves & Cumin: waking up whole spices before grinding",
    excerpt:
      "Dry-roasting whole spices for 60 seconds releases aromatic oils that pre-mixed packets lose months ago.",
    image: "/sites/farminix/spices-collection.webp",
    productHref: "/products?category=Spices",
    productLabel: "Explore whole spices",
    points: [
      "Lightly crush green cardamom pods right before adding them to pulao, kheer, or chai.",
      "Toast cumin seeds in a dry pan just until fragrant — stop before they darken.",
      "Use whole cloves sparingly in rice dishes for gentle warmth without overpowering.",
      "Keep whole spices in small dark jars near the prep counter for quick tempering.",
    ],
  },
];

const CATEGORIES = [
  "All",
  "Know Your Grain",
  "Know Your Spice",
  "Storage Guide",
  "Farm Story",
  "Saved",
] as const;

const BLOG_RIBBON = [
  "RICE COOKING TIPS",
  "GUNTUR SPICE NOTES",
  "STORAGE GUIDES",
  "PURE MILL STORIES",
  "ZERO SYNTHETIC POLISH",
];

const MYTH_CARDS = [
  {
    id: "m1",
    label: "Myth #01",
    bg: "#4f1891",
    ink: "#fff9dc",
    myth: "“Shinier white rice means better quality.”",
    truth: "Harsh chemical polish strips surface nutrients. Natural Sortex-cleaned rice has a gentle pearly tone and better aroma.",
  },
  {
    id: "m2",
    label: "Myth #02",
    bg: "#d84315",
    ink: "#fff9dc",
    myth: "“Darker red chilly powder always means hotter.”",
    truth: "Deep crimson colour comes from natural Guntur pigments. Balanced warmth depends on the chilli variety and sun-drying.",
  },
  {
    id: "m3",
    label: "Myth #03",
    bg: "#173f89",
    ink: "#fff9dc",
    myth: "“Pre-ground spices stay fresh forever.”",
    truth: "Steam and sunlight flatten volatile oils fast. Keep jars airtight and always scoop with a dry spoon.",
  },
  {
    id: "m4",
    label: "Myth #04",
    bg: "#1d5c3b",
    ink: "#fff9dc",
    myth: "“Skipping the rice soak saves time.”",
    truth: "A 20-minute soak helps aged grains elongate evenly without cracking — lighter texture, faster simmer.",
  },
];

const BASICS_101 = [
  { num: "01", title: "Wash gently, never scrub", desc: "Swirl rice twice with cool water so clean grains stay intact." },
  { num: "02", title: "Rest rice 5 minutes covered", desc: "Trapped steam finishes the top layer evenly without turning mushy." },
  { num: "03", title: "Bloom powders off high flame", desc: "Take tadka off direct fire before stirring in red chilly powder." },
  { num: "04", title: "Elevate 26 Kg sacks", desc: "Always place woven bags on a dry wooden or plastic rack off cool floors." },
];

const HERO_WORDS = ["rice", "chilly", "turmeric", "storage"];
const SAVED_KEY = "farminix-blog-saved-v1";

function PostThumb({ post }: { post: JournalPost }) {
  if (post.isCutout) {
    return (
      <div
        style={{ backgroundColor: post.wellBg || "#f5efe4" }}
        className="w-full h-full flex items-center justify-center p-3"
      >
        <Image
          src={post.image}
          alt={post.title}
          width={360}
          height={520}
          className="h-full w-auto object-contain drop-shadow-[0_10px_14px_rgba(20,18,16,0.2)]"
        />
      </div>
    );
  }
  return (
    <Image
      src={post.image}
      alt={post.title}
      width={640}
      height={400}
      className="w-full h-full object-cover"
    />
  );
}

export function BlogView() {
  const { allProducts, addToCart, setIsCartOpen } = useStore();
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("All");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"new" | "quick" | "long">("new");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [heroIdx, setHeroIdx] = useState(0);
  const [activePost, setActivePost] = useState<JournalPost | null>(null);
  const [flippedMyths, setFlippedMyths] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [typedPlaceholder, setTypedPlaceholder] = useState('Try "rice"');
  const [wordIdx, setWordIdx] = useState(0);
  const [spinIdx, setSpinIdx] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [noteChannel, setNoteChannel] = useState<"email" | "whatsapp">("email");
  const [noteValue, setNoteValue] = useState("");
  const [noteError, setNoteError] = useState("");
  const [noteBusy, setNoteBusy] = useState(false);
  const [noteDone, setNoteDone] = useState(false);
  const [noteShake, setNoteShake] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const spinTimerRef = useRef<number | null>(null);

  // Hydrate saved bookmarks from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SAVED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          window.setTimeout(() => setSavedIds(parsed.filter((x) => typeof x === "string")), 0);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePost(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (spinTimerRef.current) window.clearInterval(spinTimerRef.current);
    };
  }, []);

  // Animated typing placeholder (matching Zoff Blog)
  useEffect(() => {
    const word = HERO_WORDS[wordIdx % HERO_WORDS.length];
    let i = 0;
    let deleting = false;
    let timer = 0;
    const tick = () => {
      if (!deleting) {
        i += 1;
        setTypedPlaceholder(`Try "${word.slice(0, i)}"`);
        if (i >= word.length) {
          deleting = true;
          timer = window.setTimeout(tick, 1500);
          return;
        }
        timer = window.setTimeout(tick, 90);
      } else {
        i -= 1;
        setTypedPlaceholder(`Try "${word.slice(0, Math.max(0, i))}"`);
        if (i <= 0) {
          setWordIdx((w) => (w + 1) % HERO_WORDS.length);
          return;
        }
        timer = window.setTimeout(tick, 45);
      }
    };
    timer = window.setTimeout(tick, 180);
    return () => window.clearTimeout(timer);
  }, [wordIdx]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const featured = JOURNAL_POSTS.slice(0, 3);
  const activeHero = featured[heroIdx % featured.length];
  const spinPick = JOURNAL_POSTS[spinIdx % JOURNAL_POSTS.length];

  const visible = useMemo(() => {
    const list = JOURNAL_POSTS.filter((p) => {
      const matchesCat =
        filter === "All"
          ? true
          : filter === "Saved"
            ? savedIds.includes(p.id)
            : p.category === filter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q || `${p.title} ${p.excerpt} ${p.category}`.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
    if (sortBy === "quick") return [...list].sort((a, b) => a.readMinutes - b.readMinutes);
    if (sortBy === "long") return [...list].sort((a, b) => b.readMinutes - a.readMinutes);
    return list;
  }, [filter, query, savedIds, sortBy]);

  const rackProducts = useMemo(
    () => allProducts.filter((p) => p.enabled).slice(0, 6),
    [allProducts]
  );

  const handleSpin = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    let ticks = 0;
    const target = (spinIdx + 1 + Math.floor(Math.random() * (JOURNAL_POSTS.length - 1))) % JOURNAL_POSTS.length;
    spinTimerRef.current = window.setInterval(() => {
      ticks += 1;
      if (ticks >= 8) {
        if (spinTimerRef.current) window.clearInterval(spinTimerRef.current);
        spinTimerRef.current = null;
        setSpinIdx(target);
        setIsSpinning(false);
        return;
      }
      setSpinIdx((s) => (s + 1) % JOURNAL_POSTS.length);
    }, 90);
  };

  const handleNoteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const v = noteValue.trim();
    const ok =
      noteChannel === "email"
        ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
        : /^[6-9]\d{9}$/.test(v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, ""));
    if (!ok) {
      setNoteError(
        noteChannel === "email"
          ? "Enter an email like name@example.com."
          : "Enter a 10-digit Indian mobile number."
      );
      setNoteShake(false);
      window.requestAnimationFrame(() => setNoteShake(true));
      return;
    }
    setNoteError("");
    setNoteBusy(true);
    try {
      await customerApi("/api/newsletter", {
        method: "POST",
        body: JSON.stringify({
          contact: v,
          channel: noteChannel,
          source: "blog",
        }),
      });
      setNoteDone(true);
      setNoteValue("");
    } catch (err) {
      setNoteError(
        err instanceof Error
          ? err.message
          : "Unable to subscribe right now. Please try again."
      );
      setNoteShake(false);
      window.requestAnimationFrame(() => setNoteShake(true));
    } finally {
      setNoteBusy(false);
    }
  };

  return (
    <div className="zblg min-h-screen bg-[#fbf7ee]">
      {/* Sky-Blue #53c4f3 Blog Hero w/ Rotating Sunburst + Parallax Cutouts + Stacked Deck */}
      <section className="relative overflow-hidden bg-[#53c4f3] text-[#141210] py-10 sm:py-14 lg:py-16">
        <div className="store-container relative z-10">
          <div className="grid lg:grid-cols-[1.08fr_0.92fr] gap-10 lg:gap-12 items-center">
            <div className="text-left space-y-5">
              <nav className="zoff-font-mono text-[11px] uppercase tracking-[0.16em] text-[#141210]/70">
                <Link href="/" className="hover:underline">
                  Home
                </Link>{" "}
                / <span>Blog</span>
              </nav>

              <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#141210] bg-[#ffdf23] px-3.5 py-1.5 zoff-font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#141210]">
                <span className="text-[#4f1891]" aria-hidden="true">
                  ●
                </span>
                The Farminix Blog
              </span>

              <h1
                className="zoff-font-display text-[clamp(38px,5.8vw,78px)] leading-[0.94] tracking-[0.005em] text-[#fff9dc]"
                style={{
                  WebkitTextStroke: "0.02em #141210",
                  paintOrder: "stroke fill",
                  textShadow:
                    "0.02em 0.025em 0 #141210, 0.04em 0.05em 0 #141210",
                }}
              >
                Recipes, spice
                <span className="block">
                  notes <span className="text-[#ffdf23]">and the</span>
                </span>
                <span className="block text-[#ffdf23]">odd tip.</span>
              </h1>

              <p className="text-[16px] sm:text-[17.5px] text-[#141210]/85 max-w-[46ch] leading-[1.52] font-medium">
                Written next to the mill. What aged rice actually does, why
                Guntur spices stay vibrant, and how to store every pack fresh.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  document
                    .getElementById("blog-archive")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex items-center gap-2 rounded-2xl border-2 border-[#141210] bg-white p-1.5 shadow-[4px_5px_0_#141210] max-w-md"
              >
                <Search size={18} className="ml-2.5 text-[#4a4640] shrink-0" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={typedPlaceholder}
                  aria-label="Search blog guides"
                  className="w-full min-w-0 bg-transparent px-1 py-2 text-sm text-[#141210] outline-none placeholder:text-[#6b645c]"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-[#141210] px-4 py-2 text-sm font-semibold text-[#fff9dc] hover:bg-[#4f1891] transition-colors cursor-pointer"
                >
                  Search
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-[#141210]/80">
                  People are reading:
                </span>
                {["Rice", "Chilly", "Turmeric"].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      document
                        .getElementById("blog-archive")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="rounded-full border-2 border-[#141210] bg-[#dff7ef] px-3 py-1 font-semibold text-[#141210] hover:bg-[#ffdf23] transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Rotating Sunburst + Parallax Transparent Cutouts + Stacked Deck */}
            <div
              className="relative flex flex-col items-center justify-center py-6"
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setParallax({
                  x: (e.clientX - r.left) / r.width - 0.5,
                  y: (e.clientY - r.top) / r.height - 0.5,
                });
              }}
              onPointerLeave={() => setParallax({ x: 0, y: 0 })}
            >
              <div
                className="pointer-events-none absolute w-[360px] h-[360px] sm:w-[440px] sm:h-[440px] rounded-full zblg-sunburst"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute w-[260px] h-[260px] sm:w-[310px] sm:h-[310px] rounded-full bg-[#ffdf23] border-2 border-[#141210]"
                aria-hidden="true"
              />

              {/* Floating Cutouts behind stacked deck */}
              <Image
                src={CUTOUT_IMAGES.turmeric}
                alt=""
                width={330}
                height={507}
                aria-hidden="true"
                className="zblg-pack hidden sm:block w-16 lg:w-20 left-2 lg:left-4 top-8 -rotate-12"
                style={{
                  transform: `translate(${parallax.x * -24}px, ${parallax.y * -18}px)`,
                }}
              />
              <Image
                src={CUTOUT_IMAGES.chilly}
                alt=""
                width={275}
                height={420}
                aria-hidden="true"
                className="zblg-pack hidden sm:block w-16 lg:w-20 left-3 lg:left-6 bottom-12 rotate-6"
                style={{
                  transform: `translate(${parallax.x * 18}px, ${parallax.y * -12}px)`,
                }}
              />
              <Image
                src={CUTOUT_IMAGES.wholeSpices}
                alt=""
                width={323}
                height={468}
                aria-hidden="true"
                className="zblg-pack hidden sm:block w-16 lg:w-20 right-1 lg:right-3 bottom-16 rotate-12"
                style={{
                  transform: `translate(${parallax.x * -20}px, ${parallax.y * 16}px)`,
                }}
              />

              <span className="zoff-font-hand absolute top-0 right-4 sm:right-10 text-[24px] sm:text-[28px] leading-none text-[#141210] rotate-6 z-20">
                fresh off the mill
              </span>
              <svg
                className="zblg-arrow hidden sm:block absolute top-8 right-12 w-10 h-10 z-20 pointer-events-none"
                viewBox="0 0 48 48"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M38 6C34 18 22 24 12 36M12 36l2-11M12 36l11-2"
                  stroke="#141210"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Stacked Card Deck */}
              <div className="relative z-10 w-full max-w-[330px] sm:max-w-[350px]">
                <div
                  className="pointer-events-none absolute inset-0 rounded-3xl border-[3px] border-[#141210] bg-[#fff3c4] translate-x-3 translate-y-2 rotate-3"
                  aria-hidden="true"
                />
                <div className="relative rounded-3xl border-[3px] border-[#141210] bg-[#fbf7ee] p-3 shadow-[7px_8px_0_#141210] -rotate-2 transition-transform hover:rotate-0">
                  <div className="aspect-[16/10] overflow-hidden rounded-2xl border-2 border-[#141210] bg-[#f5efe4]">
                    <PostThumb post={activeHero} />
                  </div>
                  <div className="pt-3 px-1 text-left">
                    <h2 className="text-[17px] font-bold text-[#141210] leading-snug line-clamp-2">
                      {activeHero.title}
                    </h2>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="zoff-font-mono text-[10.5px] text-[#4a4640]">
                        {activeHero.readTime}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActivePost(activeHero)}
                        className="rounded-xl border-2 border-[#141210] bg-[#4f1891] px-3.5 py-1.5 text-xs font-semibold text-[#fff9dc] shadow-[2px_2px_0_#141210] inline-flex items-center gap-1.5 hover:bg-[#370f6b] cursor-pointer"
                      >
                        <span>Read</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Feature Deck Controls */}
              <div className="relative z-20 mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setHeroIdx(
                      (curr) => (curr - 1 + featured.length) % featured.length
                    )
                  }
                  className="zh-icon-btn w-9 h-9 border-[#141210]"
                  aria-label="Previous featured post"
                >
                  <ArrowLeft size={15} />
                </button>
                <span className="zoff-font-mono text-xs font-bold text-[#141210] bg-[#fbf7ee] px-3 py-1 rounded-full border-2 border-[#141210]">
                  {String((heroIdx % featured.length) + 1).padStart(2, "0")} /{" "}
                  {String(featured.length).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setHeroIdx((curr) => (curr + 1) % featured.length)
                  }
                  className="zh-icon-btn w-9 h-9 border-[#141210]"
                  aria-label="Next featured post"
                >
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Scrolling Purple Ribbon */}
      <div className="usp-marquee select-none" aria-hidden="true">
        <div className="usp-marquee__track">
          {[0, 1].map((dup) => (
            <div key={dup} className="usp-marquee__group">
              {BLOG_RIBBON.map((label) => (
                <span key={`${dup}-${label}`} className="inline-flex items-center gap-8">
                  <span>{label}</span>
                  <span className="text-[#ffdf23]">★</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Sand-Cream Archive Grid w/ Saved filter, Sort & Grid/List toggle */}
      <section id="blog-archive" className="bg-[#f5efe4] py-12 sm:py-16 scroll-mt-24">
        <div className="store-container">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6 text-left">
            <div>
              <p className="zh-eyebrow zh-eyebrow--warm mb-2">
                All guides &amp; notes
              </p>
              <h2 className="zh-retro">
                The <em>archive.</em>
              </h2>
            </div>
            <div className="flex items-center gap-2.5">
              <label className="sr-only" htmlFor="blog-sort">
                Sort guides
              </label>
              <select
                id="blog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "new" | "quick" | "long")}
                className="rounded-xl border-2 border-[#141210] bg-white px-3 py-2 text-xs font-bold text-[#141210] cursor-pointer"
              >
                <option value="new">Sort: Newest</option>
                <option value="quick">Quickest read</option>
                <option value="long">Longest read</option>
              </select>
              <div className="inline-flex rounded-xl border-2 border-[#141210] bg-white overflow-hidden">
                <button
                  type="button"
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                  onClick={() => setViewMode("grid")}
                  className={`p-2 cursor-pointer ${
                    viewMode === "grid" ? "bg-[#141210] text-[#ffdf23]" : "text-[#141210]"
                  }`}
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  type="button"
                  aria-label="List view"
                  aria-pressed={viewMode === "list"}
                  onClick={() => setViewMode("list")}
                  className={`p-2 cursor-pointer ${
                    viewMode === "list" ? "bg-[#141210] text-[#ffdf23]" : "text-[#141210]"
                  }`}
                >
                  <List size={15} />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-8">
            {CATEGORIES.map((cat) => {
              const isActive = filter === cat;
              const count =
                cat === "All"
                  ? JOURNAL_POSTS.length
                  : cat === "Saved"
                    ? savedIds.length
                    : JOURNAL_POSTS.filter((p) => p.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`px-4 py-2 rounded-full border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#4f1891] border-[#141210] text-[#fff9dc] shadow-[3px_3px_0_#141210]"
                      : "bg-white border-[#141210]/20 text-[#141210] hover:border-[#141210]"
                  }`}
                >
                  {cat} <span className="opacity-70 ml-0.5">{count}</span>
                </button>
              );
            })}
          </div>

          {visible.length === 0 ? (
            <div className="rounded-3xl border-2 border-[#141210] bg-white p-10 text-center">
              <p className="text-base font-semibold text-[#141210]">
                {filter === "Saved"
                  ? "No saved guides yet. Tap the heart on any card to keep it here."
                  : `No guides matched “${query}”.`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setFilter("All");
                }}
                className="zh-btn mt-4"
              >
                Show all guides
              </button>
            </div>
          ) : (
            <div
              className={
                viewMode === "list"
                  ? "flex flex-col gap-4"
                  : "grid sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6"
              }
            >
              {visible.map((post) => {
                const isSaved = savedIds.includes(post.id);
                return (
                  <article
                    key={post.id}
                    className={`relative rounded-2xl border-2 border-[#141210] bg-white shadow-[4px_5px_0_#141210] overflow-hidden text-left hover:-translate-y-1 transition-transform ${
                      viewMode === "list"
                        ? "grid sm:grid-cols-[240px_1fr]"
                        : "flex flex-col"
                    }`}
                  >
                    <button
                      type="button"
                      aria-label={isSaved ? "Remove saved guide" : "Save guide for later"}
                      aria-pressed={isSaved}
                      onClick={() => toggleSave(post.id)}
                      className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full border-2 border-[#141210] flex items-center justify-center cursor-pointer transition-colors ${
                        isSaved
                          ? "bg-[#4f1891] text-[#ffdf23]"
                          : "bg-white/95 text-[#141210] hover:bg-[#ffdf23]"
                      }`}
                    >
                      <Heart size={14} fill={isSaved ? "currentColor" : "none"} />
                    </button>

                    <div
                      className={`bg-[#fbf7ee] overflow-hidden ${
                        viewMode === "list"
                          ? "aspect-[16/10] sm:aspect-auto sm:h-full border-b-2 sm:border-b-0 sm:border-r-2 border-[#141210]/10"
                          : "aspect-[16/10] border-b-2 border-[#141210]/10"
                      }`}
                    >
                      <PostThumb post={post} />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2 pr-8">
                          <span className="zoff-font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4f1891]">
                            {post.category}
                          </span>
                          <span className="inline-flex items-center gap-1 zoff-font-mono text-[10px] text-[#6b645c]">
                            <Clock size={11} />
                            {post.readTime}
                          </span>
                        </div>
                        <h3 className="text-[18.5px] font-bold tracking-[-0.015em] text-[#141210] leading-snug">
                          {post.title}
                        </h3>
                        <p className="text-[14px] text-[#4a4640] leading-relaxed mt-2">
                          {post.excerpt}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-[#e4dcc9]">
                        <button
                          type="button"
                          onClick={() => setActivePost(post)}
                          className="zh-textlink text-[11px] cursor-pointer"
                        >
                          <span>Read guide</span>
                          <ArrowRight size={13} />
                        </button>
                        <span className="zoff-font-mono text-[11px] font-semibold text-[#141210]/45">
                          {post.num}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Kitchen Arguments, Settled — 4 3D Flip Cards (Zoff Blog signature!) */}
      <section className="py-12 sm:py-16 bg-[#fbf7ee] border-t-2 border-[#141210]">
        <div className="store-container text-left">
          <p className="zh-eyebrow zh-eyebrow--warm mb-2">Tap to flip</p>
          <h2 className="zh-retro mb-8">
            Kitchen arguments, <em>settled.</em>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {MYTH_CARDS.map((card) => {
              const flipped = Boolean(flippedMyths[card.id]);
              return (
                <div
                  key={card.id}
                  className={`zblg-flip ${flipped ? "is-flipped" : ""}`}
                >
                  <div className="zblg-flip__inner">
                    <button
                      type="button"
                      onClick={() =>
                        setFlippedMyths((prev) => ({ ...prev, [card.id]: true }))
                      }
                      style={{ backgroundColor: card.bg, color: card.ink }}
                      className="zblg-face cursor-pointer"
                    >
                      <span className="zoff-font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] opacity-85">
                        {card.label}
                      </span>
                      <h3 className="zoff-font-display text-2xl sm:text-[26px] leading-tight my-auto">
                        {card.myth}
                      </h3>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold underline underline-offset-4">
                        Flip to settle it →
                      </span>
                    </button>

                    <div className="zblg-face zblg-face--back bg-[#fff9dc] text-[#141210]">
                      <span className="zoff-font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#4f1891]">
                        The truth
                      </span>
                      <p className="text-sm sm:text-[15px] font-semibold leading-relaxed my-auto">
                        {card.truth}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setFlippedMyths((prev) => ({ ...prev, [card.id]: false }))
                        }
                        className="text-xs font-bold underline cursor-pointer text-left"
                      >
                        ← Flip back
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Can't Pick? Spin the Blog Roulette */}
      <section className="py-12 sm:py-16 bg-[#f5efe4] border-y-2 border-[#141210]">
        <div className="store-container">
          <div className="rounded-3xl border-2 border-[#141210] bg-[#4f1891] text-[#fff9dc] p-6 sm:p-10 shadow-[7px_8px_0_#141210] grid md:grid-cols-[1.05fr_0.95fr] gap-8 items-center text-left">
            <div className="space-y-4">
              <span className="inline-flex rounded-full border-2 border-[#141210] bg-[#ffdf23] px-3 py-1 zoff-font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#141210]">
                Blog roulette
              </span>
              <h2 className="zoff-heading-cream text-3xl sm:text-5xl">
                Can&apos;t pick tonight?{" "}
                <span className="text-[#ffdf23]">Spin the blog.</span>
              </h2>
              <p className="text-sm sm:text-base text-white/85 max-w-md leading-relaxed">
                Tap once and let our archive choose your next 3-minute kitchen
                read.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={handleSpin}
                  className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-[#141210] bg-[#ffdf23] text-[#141210] font-bold text-sm shadow-[3px_4px_0_#141210] hover:bg-white cursor-pointer disabled:opacity-70"
                >
                  <Shuffle size={16} />
                  <span>{isSpinning ? "Spinning..." : "Spin again"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActivePost(spinPick)}
                  className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-[#fff9dc] bg-transparent text-[#fff9dc] font-bold text-sm hover:bg-white/15 cursor-pointer"
                >
                  <span>Read guide</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>

            <div
              className={`rounded-2xl border-2 border-[#141210] bg-[#fbf7ee] text-[#141210] p-4 shadow-[5px_6px_0_#240c42] flex items-center gap-4 ${
                isSpinning ? "zshop-spin-rolling" : ""
              }`}
            >
              <div className="w-24 h-24 rounded-xl border-2 border-[#141210] overflow-hidden shrink-0 bg-[#f5efe4]">
                <PostThumb post={spinPick} />
              </div>
              <div className="min-w-0">
                <span className="zoff-font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#4f1891]">
                  {spinPick.category} · {spinPick.readTime}
                </span>
                <h3 className="text-base font-bold leading-snug line-clamp-2 mt-1">
                  {spinPick.title}
                </h3>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* A Little Know-How (01–04 Spice & Grain Basics) */}
      <section className="py-12 sm:py-16 bg-[#fbf7ee]">
        <div className="store-container text-left">
          <p className="zh-eyebrow zh-eyebrow--warm mb-2">Kitchen 101</p>
          <h2 className="zh-retro mb-8">
            A little know-how. <em>A lot of flavour.</em>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {BASICS_101.map((b) => (
              <div
                key={b.num}
                className="zp-sticker rounded-2xl bg-white p-5 flex flex-col gap-2"
              >
                <span className="zoff-font-display text-3xl text-[#4f1891]">
                  {b.num}
                </span>
                <h3 className="text-base font-bold text-[#141210]">{b.title}</h3>
                <p className="text-sm text-[#4a4640] leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mint #7ae8ca Chef Spotlight */}
      <section className="bg-[#7ae8ca] border-y-2 border-[#141210] py-12 sm:py-16">
        <div className="store-container grid md:grid-cols-[0.85fr_1.15fr] gap-8 items-center text-left">
          <div className="relative max-w-[300px] mx-auto w-full">
            <div className="aspect-[4/5] rounded-t-full rounded-b-3xl border-[3px] border-[#141210] bg-[#ffdf23] overflow-hidden shadow-[6px_7px_0_#141210]">
              <Image
                src="/sites/farminix/chef-spotlight.webp"
                alt="Farminix kitchen recipes"
                width={760}
                height={895}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
          <div className="space-y-4">
            <span className="zoff-font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#005344]">
              Tested in real kitchens
            </span>
            <h2 className="zoff-font-display text-4xl sm:text-5xl text-[#141210] leading-[1.02]">
              Home recipes built on honest Guntur staples.
            </h2>
            <p className="text-base text-[#141210]/85 max-w-lg leading-relaxed">
              From fluffy Family Choice Rice pulao to fiery tadka dal and golden
              turmeric milk — browse step-by-step dishes ready for weeknights.
            </p>
            <Link href="/recipes" className="zh-btn">
              <span>Explore all recipes</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Stock the Rack Horizontal Product Carousel */}
      {rackProducts.length > 0 && (
        <section className="py-12 sm:py-16 bg-[#fbf7ee]">
          <div className="store-container text-left">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <p className="zh-eyebrow zh-eyebrow--warm mb-1.5">Shop the shelf</p>
                <h2 className="zh-retro">
                  Stock the rack <em>these notes use.</em>
                </h2>
              </div>
              <div className="hidden sm:flex gap-2">
                <button
                  type="button"
                  aria-label="Scroll products left"
                  onClick={() =>
                    railRef.current?.scrollBy({ left: -280, behavior: "smooth" })
                  }
                  className="zh-icon-btn w-9 h-9"
                >
                  <ArrowLeft size={15} />
                </button>
                <button
                  type="button"
                  aria-label="Scroll products right"
                  onClick={() =>
                    railRef.current?.scrollBy({ left: 280, behavior: "smooth" })
                  }
                  className="zh-icon-btn w-9 h-9"
                >
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>

            <div ref={railRef} className="zblg-rail">
              {rackProducts.map((p) => {
                const c = getProductCutout(p);
                return (
                  <div
                    key={p.id}
                    className="rounded-2xl border-2 border-[#141210] bg-white p-3.5 shadow-[4px_5px_0_#141210] flex flex-col justify-between gap-3"
                  >
                    <Link
                      href={`/product/${slugifyProduct(p.name)}`}
                      className="aspect-square rounded-xl bg-[#f5efe4] p-3 flex items-center justify-center overflow-hidden"
                    >
                      <FallbackImage
                        src={c || p.image}
                        alt={p.name}
                        width={260}
                        height={260}
                        className="h-full w-auto object-contain"
                      />
                    </Link>
                    <div>
                      <p className="font-bold text-sm text-[#141210] line-clamp-1">
                        {p.name}
                      </p>
                      <p className="zoff-font-mono text-[10.5px] text-[#4a4640] mt-0.5">
                        {p.price > 0
                          ? `₹${p.price.toLocaleString("en-IN")} · ${p.weight}`
                          : "Upcoming"}
                      </p>
                    </div>
                    {p.inStock && p.price > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(p);
                          setIsCartOpen(true);
                        }}
                        className="w-full rounded-xl border-2 border-[#141210] bg-[#4f1891] text-[#fff9dc] py-2 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer hover:bg-[#370f6b]"
                      >
                        <span>Add</span>
                        <Plus size={13} />
                      </button>
                    ) : (
                      <Link
                        href={`/product/${slugifyProduct(p.name)}`}
                        className="w-full rounded-xl border-2 border-[#141210] bg-[#fbf7ee] text-[#141210] py-2 text-xs font-bold text-center"
                      >
                        View details
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Weekly Note Signup Card (Email / WhatsApp toggle + shake validation) */}
      <section className="pb-16 bg-[#fbf7ee]">
        <div className="store-container">
          <div className="rounded-3xl border-2 border-[#141210] bg-[#4f1891] text-[#fff9dc] p-7 sm:p-12 shadow-[7px_8px_0_#141210] max-w-4xl mx-auto text-center">
            <h2 className="zoff-heading-cream text-3xl sm:text-5xl">
              One note a week.{" "}
              <span className="text-[#ffdf23]">Nothing stale.</span>
            </h2>
            <p className="text-sm sm:text-base text-white/85 max-w-lg mx-auto mt-3">
              Rice cooking ratios, fresh Guntur harvest notes, and quick family
              recipes.
            </p>

            {!noteDone ? (
              <form
                noValidate
                onSubmit={handleNoteSubmit}
                className="mt-6 max-w-md mx-auto space-y-3"
              >
                <div className="inline-flex rounded-full border-2 border-[#141210] bg-white p-1">
                  {(["email", "whatsapp"] as const).map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => {
                        setNoteChannel(ch);
                        setNoteValue("");
                        setNoteError("");
                      }}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold capitalize cursor-pointer ${
                        noteChannel === ch
                          ? "bg-[#4f1891] text-[#fff9dc]"
                          : "text-[#141210]"
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
                <div
                  className={`flex items-center gap-2 rounded-2xl border-2 border-[#141210] bg-white p-1.5 ${
                    noteShake ? "zblg-shake" : ""
                  }`}
                  onAnimationEnd={() => setNoteShake(false)}
                >
                  {noteChannel === "whatsapp" && (
                    <span className="pl-2.5 text-xs font-bold text-[#141210]">
                      +91
                    </span>
                  )}
                  <input
                    type={noteChannel === "email" ? "email" : "tel"}
                    value={noteValue}
                    onChange={(e) => {
                      setNoteValue(e.target.value);
                      if (noteError) setNoteError("");
                    }}
                    placeholder={
                      noteChannel === "email"
                        ? "you@example.com"
                        : "10-digit mobile number"
                    }
                    className="w-full min-w-0 bg-transparent px-2 py-2 text-sm text-[#141210] outline-none"
                  />
                  <button
                    type="submit"
                    disabled={noteBusy}
                    className="shrink-0 rounded-xl bg-[#ffdf23] border-2 border-[#141210] px-4 py-2 text-xs font-bold text-[#141210] cursor-pointer disabled:opacity-60"
                  >
                    {noteBusy ? "Saving…" : "Notify me"}
                  </button>
                </div>
                {noteError && (
                  <p className="text-xs font-bold text-[#ffdf23]">{noteError}</p>
                )}
              </form>
            ) : (
              <div className="mt-6 inline-flex items-center gap-2 rounded-2xl border-2 border-[#141210] bg-[#ffdf23] text-[#141210] px-5 py-3 text-sm font-bold">
                <span>You&apos;re on the list — see you next Sunday!</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Readable Guide Modal — portaled to body so z-[110] covers sticky header */}
      {activePost &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activePost.title}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4"
            onClick={() => setActivePost(null)}
          >
            <div
              className="w-full max-w-xl max-h-[86vh] overflow-y-auto rounded-3xl border-[3px] border-[#141210] bg-[#fbf7ee] shadow-[8px_10px_0_#141210] text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 p-5 sm:p-6 border-b border-[#e4dcc9]">
                <div>
                  <span className="zoff-font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#4f1891] font-semibold">
                    Lesson {activePost.num} · {activePost.category}
                  </span>
                  <h2 className="zoff-font-display text-2xl sm:text-3xl text-[#141210] leading-snug mt-1">
                    {activePost.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePost(null)}
                  aria-label="Close guide"
                  className="zh-icon-btn shrink-0"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="p-5 sm:p-6 space-y-4">
                <p className="text-[15px] text-[#3d3833] leading-relaxed">
                  {activePost.excerpt}
                </p>
                <ol className="space-y-2.5">
                  {activePost.points.map((pt, i) => (
                    <li
                      key={pt}
                      className="flex items-start gap-3 rounded-xl bg-white border border-[#e4dcc9] p-3 text-[14px] text-[#141210]"
                    >
                      <span className="zoff-font-mono text-[11px] font-bold w-6 h-6 rounded-full bg-[#4f1891] text-[#fff9dc] flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{pt}</span>
                    </li>
                  ))}
                </ol>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href={activePost.productHref}
                    onClick={() => setActivePost(null)}
                    className="zh-btn"
                  >
                    <span>{activePost.productLabel}</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
