"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { useInView } from "@/hooks/useInView";
import { ABOUT_PAGE_DATA } from "@/lib/farminix/data";

const DISH_CARDS = [
  {
    title: "Family Choice Rice",
    desc: "26 Kg Sortex-cleaned everyday harvest bags",
    tag: "Fluffy & aged",
    href: "/products?category=Rice",
    image: "/sites/farminix/pack-rice-studio.webp",
  },
  {
    title: "Spices & Masalas",
    desc: "Whole red chillies, cloves, cumin & cardamom pouches",
    tag: "Bold & aromatic",
    href: "/products?category=Spices",
    image: "/sites/farminix/pack-whole-spices.webp",
  },
  {
    title: "Dry Fruits & Nuts",
    desc: "Cashews, almonds, kishmish, pistachios & peanuts",
    tag: "Whole & crisp",
    href: "/products?category=Dry%20Fruits",
    image: "/sites/farminix/pack-dry-fruits.webp",
  },
  {
    title: "Dals & Grocery",
    desc: "Unpolished pulses, sugar & everyday kitchen staples",
    tag: "Hearty & comforting",
    href: "/products?category=Grocery",
    image: "/sites/farminix/pack-grocery-dal.webp",
  },
];

/* Repeat 3 sets for seamless infinite scroll wrap matching Zoff's .dish-rail */
const DISH_SETS = [0, 1, 2];

export function FarmProcessSection() {
  const [openStep, setOpenStep] = useState(0);
  const [insideRef, insideInView] = useInView<HTMLElement>({ threshold: 0.2 });
  const [dishSectionRef, dishInView] = useInView<HTMLElement>({
    threshold: 0.1,
    once: false,
  });

  const railRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const hoverRef = useRef(false);
  const dragRef = useRef(false);
  const pausedUntilRef = useRef(0);
  const startXRef = useRef(0);
  const startLeftRef = useRef(0);
  const movedPxRef = useRef(0);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    const rail = railRef.current;
    const grid = gridRef.current;
    if (!rail || !grid) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const getSetWidth = () => {
      const first = grid.children[0] as HTMLElement | undefined;
      const secondSetFirst = grid.children[DISH_CARDS.length] as
        | HTMLElement
        | undefined;
      if (!first || !secondSetFirst) return 0;
      return secondSetFirst.offsetLeft - first.offsetLeft;
    };

    let pos = getSetWidth();
    if (pos > 0) rail.scrollLeft = pos;

    let last = 0;
    let rafId = 0;

    const wrap = () => {
      const w = getSetWidth();
      if (w <= 0) return;
      if (rail.scrollLeft >= w * 2) {
        rail.scrollLeft -= w;
      } else if (rail.scrollLeft <= 2) {
        rail.scrollLeft += w;
      }
      pos = rail.scrollLeft;
    };

    const tick = (now: number) => {
      const dt = last ? Math.min(now - last, 50) : 16;
      last = now;
      if (
        dishInView &&
        !hoverRef.current &&
        !dragRef.current &&
        now > pausedUntilRef.current &&
        !document.hidden
      ) {
        const w = getSetWidth();
        if (w > 0) {
          pos += dt * 0.055;
          rail.scrollLeft = pos;
          if (rail.scrollLeft >= w * 2) {
            rail.scrollLeft -= w;
            pos = rail.scrollLeft;
          } else if (Math.abs(rail.scrollLeft - pos) > 2) {
            pos = rail.scrollLeft;
          }
        }
      } else {
        pos = rail.scrollLeft;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const w = getSetWidth();
      if (
        dragRef.current ||
        performance.now() < pausedUntilRef.current ||
        (w > 0 && (rail.scrollLeft >= w * 2 || rail.scrollLeft <= 2))
      ) {
        wrap();
      }
    };

    const hold = (ms = 2400) => {
      pausedUntilRef.current = performance.now() + ms;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragRef.current = true;
      movedPxRef.current = 0;
      startXRef.current = e.clientX;
      startLeftRef.current = rail.scrollLeft;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - startXRef.current;
      movedPxRef.current = Math.max(movedPxRef.current, Math.abs(dx));
      if (movedPxRef.current > 4) setIsDragging(true);
      rail.scrollLeft = startLeftRef.current - dx;
    };

    const onPointerUp = () => {
      if (!dragRef.current) return;
      dragRef.current = false;
      hold(2000);
      pos = rail.scrollLeft;
      if (movedPxRef.current > 6) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 120);
      }
      window.setTimeout(() => setIsDragging(false), 0);
    };

    const onTouchStart = () => hold(3500);
    const onWheel = () => hold(2600);

    rail.addEventListener("scroll", onScroll, { passive: true });
    rail.addEventListener("pointerdown", onPointerDown);
    rail.addEventListener("touchstart", onTouchStart, { passive: true });
    rail.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("resize", wrap);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      rail.removeEventListener("scroll", onScroll);
      rail.removeEventListener("pointerdown", onPointerDown);
      rail.removeEventListener("touchstart", onTouchStart);
      rail.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", wrap);
    };
  }, [dishInView]);

  return (
    <>
      {/* Exact Zoff "Inside ZOFF / Humans of ZOFF" section */}
      <section
        ref={insideRef}
        id="know-the-brand"
        className={`inside-zoff zh-reveal-section${insideInView ? " is-in" : ""}`}
        aria-labelledby="farm-process-heading"
      >
        <div className="store-container">
          <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-10 lg:gap-14 items-start">
            {/* Left Intro + .inside-film Card */}
            <div className="space-y-6 text-left">
              <div className="zh-reveal-item">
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
                  <span className="inline-flex items-center gap-2 zoff-font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#ffdf23]">
                    <span className="inside-pulse" aria-hidden="true" />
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
                  <span className="mt-4 inline-flex items-center gap-2 zoff-font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#fff9dc] group-hover:text-[#ffdf23] transition-colors">
                    <span>Read our story</span>
                    <ArrowRight
                      size={14}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </span>
                </div>
                <div className="inside-film__pack relative z-10 flex items-center justify-center">
                  <Image
                    src="/sites/farminix/farminix_rice_front.webp"
                    alt="Farminix Family Choice Rice Pack"
                    width={460}
                    height={1024}
                    className="h-[195px] sm:h-[236px] w-auto max-w-none scale-[1.06] object-contain drop-shadow-[0_14px_20px_rgba(20,18,16,0.34)] transition-transform duration-300 group-hover:scale-[1.11] group-hover:-rotate-2"
                  />
                </div>
              </Link>
            </div>

            {/* Right Smooth-Animated Accordion Steps */}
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
                            className={`zoff-font-mono text-xs font-medium px-2.5 py-1 rounded-full transition-colors duration-200 ${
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
                        <span className="w-8 h-8 rounded-full border border-[#e4dcc9] flex items-center justify-center shrink-0 text-[#4f1891] transition-transform duration-200">
                          {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                        </span>
                      </button>
                      <div className="inside-step__panel" aria-hidden={!isOpen}>
                        <div className="inside-step__inner">
                          <p className="px-5 pb-5 text-[15px] text-[#4a4640] leading-[1.6] pl-[64px]">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Exact Zoff full-bleed "What are you cooking today?" band with continuous auto-scrolling .dish-rail */}
      <section
        ref={dishSectionRef}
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
        </div>

        {/* Continuous draggable infinite dish marquee matching Zoff .dish-rail */}
        <div
          ref={railRef}
          className={`dish-rail${isDragging ? " is-dragging" : ""}`}
          role="region"
          aria-label="Shop by collection. Swipe, drag, or hover to pause."
          onMouseEnter={() => {
            hoverRef.current = true;
          }}
          onMouseLeave={() => {
            hoverRef.current = false;
          }}
          onFocusCapture={() => {
            pausedUntilRef.current = performance.now() + 5000;
          }}
          onClickCapture={(e) => {
            if (suppressClickRef.current) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
        >
          <div ref={gridRef} className="dish-rail__track">
            {DISH_SETS.map((setIdx) =>
              DISH_CARDS.map((card) => {
                const isDup = setIdx !== 1;
                return (
                  <Link
                    key={`${setIdx}-${card.title}`}
                    href={card.href}
                    draggable={false}
                    aria-hidden={isDup || undefined}
                    tabIndex={isDup ? -1 : undefined}
                    className="dish-card group"
                  >
                    <div className="dish-card__photo">
                      <Image
                        src={card.image}
                        alt={isDup ? "" : card.title}
                        width={880}
                        height={660}
                        loading="lazy"
                        draggable={false}
                      />
                    </div>
                    <div className="mt-2.5">
                      <span className="zoff-font-mono text-[9.5px] font-medium uppercase tracking-[0.15em] text-[#ffdf23] block mb-0.5">
                        {card.tag}
                      </span>
                      <h3 className="text-[15px] sm:text-[16.5px] font-semibold tracking-[-0.02em] leading-snug text-[#fff9dc] flex items-center justify-between gap-2">
                        <span>{card.title}</span>
                        <ArrowRight
                          size={15}
                          className="shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                        />
                      </h3>
                      <p className="text-[11.5px] sm:text-[12.5px] text-[#fff9dc]/82 mt-0.5 leading-[1.4]">
                        {card.desc}
                      </p>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>

        {/* Exact Zoff .rtc-banner spotlight inside the purple band */}
        <div className="store-container">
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
                <Link href="/product/groundnut-oil" className="zh-textlink">
                  <span>Groundnut Oil</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 max-w-[320px] w-full mx-auto md:ml-auto">
              <div className="rounded-xl overflow-hidden bg-[#92e1c7] aspect-square group">
                <Image
                  src="/sites/farminix/chef-spotlight.webp"
                  alt="Indian home chef holding Farminix Cardamom Pod pouch"
                  width={760}
                  height={895}
                  loading="lazy"
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="rounded-xl overflow-hidden bg-[#e4d5ff] aspect-square mt-2 group">
                <Image
                  src="/sites/farminix/pack-chilly-powder.webp"
                  alt="Farminix Red Chilly Powder Pouch"
                  width={880}
                  height={660}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
