"use client";

import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import { getCategoryFallbackImage, slugifyProduct } from "@/lib/farminix/utils";
import { FallbackImage } from "./FallbackImage";
import { useStore } from "./StoreContext";

const SPOTLIGHT_NAMES = [
  "Farminix Family Choice Rice",
  "Red Chilly Powder",
  "Turmeric Powder",
  "Cashew Nuts",
  "Groundnut Oil",
];

const SLIDE_BG = [
  "radial-gradient(circle at 28% 42%, #7544cc 0, transparent 55%), radial-gradient(circle at 90% 100%, #370f6b 0, transparent 50%), #4f1891",
  "radial-gradient(circle at 28% 42%, #a2392b 0, transparent 55%), radial-gradient(circle at 90% 100%, #4b120e 0, transparent 50%), #6e1f17",
  "radial-gradient(circle at 28% 42%, #b88212 0, transparent 55%), radial-gradient(circle at 90% 100%, #4d3303 0, transparent 50%), #765008",
  "radial-gradient(circle at 28% 42%, #2b6f50 0, transparent 55%), radial-gradient(circle at 90% 100%, #0f2e20 0, transparent 50%), #1a4733",
  "radial-gradient(circle at 28% 42%, #255794 0, transparent 55%), radial-gradient(circle at 90% 100%, #0d2340 0, transparent 50%), #163761",
];

/* Mirrors Zoff's violet #ready-to-cook spotlight band with circular rtcWipe, pack blur fly-in, halo spin & float */
export function PantrySpotlightSection() {
  const { allProducts, addToCart } = useStore();
  const [activeIdx, setActiveIdx] = useState(0);
  const [leavingIdx, setLeavingIdx] = useState<number | null>(null);
  const [enteringIdx, setEnteringIdx] = useState<number | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);

  const busyRef = useRef(false);
  const dragRef = useRef<{ startX: number; startY: number; active: boolean }>({
    startX: 0,
    startY: 0,
    active: false,
  });

  const items = useMemo(() => {
    const enabled = allProducts.filter((p) => p.enabled);
    const picked = SPOTLIGHT_NAMES.map((name) =>
      enabled.find((p) => p.name.toLowerCase() === name.toLowerCase())
    ).filter((p): p is NonNullable<typeof p> => Boolean(p));
    return picked.length >= 2 ? picked : enabled.slice(0, 5);
  }, [allProducts]);

  const goTo = useCallback(
    (nextRaw: number, direction?: 1 | -1) => {
      if (items.length < 2 || busyRef.current) return;
      const next = ((nextRaw % items.length) + items.length) % items.length;
      if (next === activeIdx) return;

      busyRef.current = true;
      const stepDir: 1 | -1 = direction ?? (next > activeIdx ? 1 : -1);
      setDir(stepDir);
      setLeavingIdx(activeIdx);
      setActiveIdx(next);
      setEnteringIdx(next);

      window.setTimeout(() => {
        setLeavingIdx(null);
        busyRef.current = false;
      }, 1050);

      window.setTimeout(() => {
        setEnteringIdx((curr) => (curr === next ? null : curr));
      }, 1600);
    },
    [activeIdx, items.length]
  );

  useEffect(() => {
    return () => {
      busyRef.current = false;
    };
  }, []);

  if (items.length === 0) return null;

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(activeIdx + 1, 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(activeIdx - 1, -1);
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as HTMLElement).closest("a, button")) return;
    dragRef.current = { startX: e.clientX, startY: e.clientY, active: true };
  };

  const handlePointerUp = (e: PointerEvent<HTMLElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    dragRef.current.active = false;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      goTo(activeIdx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    }
  };

  const sectionVars = {
    "--dir": dir,
    "--wx": dir > 0 ? "78%" : "22%",
  } as CSSProperties;

  return (
    <section
      id="pantry-spotlight"
      className="rtc-section"
      style={sectionVars}
      aria-labelledby="pantry-spotlight-heading"
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      tabIndex={-1}
    >
      <div className="rtc-slides">
        {items.map((item, i) => {
          const isActive = i === activeIdx % items.length;
          const isLeaving = i === leavingIdx && !isActive;
          const isEntering = i === enteringIdx && isActive;
          const isRice = item.category === "Rice";
          const isBuyable = isRice && item.inStock && item.price > 0;
          const href = `/product/${slugifyProduct(item.name)}`;
          const bg = SLIDE_BG[i % SLIDE_BG.length];

          return (
            <div
              key={item.id}
              className={`rtc-slide${isActive ? " is-active" : ""}${
                isLeaving ? " is-leaving" : ""
              }${isEntering ? " is-entering" : ""}`}
              style={{ background: bg }}
              aria-hidden={!isActive}
            >
              <div className="store-container">
                <div className="flex items-center justify-between gap-4 mb-6 sm:mb-8">
                  <span className="zh-eyebrow zh-eyebrow--sun">
                    ● Quick pantry picks
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="hidden sm:flex items-center gap-1.5 mr-2">
                      {items.map((dotItem, dotIdx) => (
                        <button
                          key={dotItem.id}
                          type="button"
                          onClick={() => goTo(dotIdx)}
                          aria-label={`Show ${dotItem.name}`}
                          aria-current={
                            dotIdx === activeIdx % items.length
                              ? "true"
                              : undefined
                          }
                          tabIndex={isActive ? 0 : -1}
                          className={`h-2 rounded-full transition-all ${
                            dotIdx === activeIdx % items.length
                              ? "w-6 bg-[#ffdf23]"
                              : "w-2 bg-white/35 hover:bg-white/60"
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => goTo(activeIdx - 1, -1)}
                      className="rtc-arrow"
                      aria-label="Previous spotlight item"
                      tabIndex={isActive ? 0 : -1}
                    >
                      <ArrowLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => goTo(activeIdx + 1, 1)}
                      className="rtc-arrow"
                      aria-label="Next spotlight item"
                      tabIndex={isActive ? 0 : -1}
                    >
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>

                <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-8 lg:gap-14 items-center">
                  {/* Framed Spotlight Pack Card with spinning ring + yellow halo + floating pack */}
                  <Link
                    href={href}
                    className="rtc-frame group mx-auto lg:mx-0 w-full max-w-[400px]"
                    aria-label={`Explore ${item.name}`}
                    tabIndex={isActive ? 0 : -1}
                  >
                    <div className="rtc-sun rtc-feature__halo" aria-hidden="true" />
                    <div className="rtc-ring" aria-hidden="true" />
                    <FallbackImage
                      src={item.image}
                      fallbackSrc={getCategoryFallbackImage(item.category)}
                      alt={item.name}
                      width={640}
                      height={640}
                      className={
                        isRice
                          ? "rtc-feature__pack relative z-10 w-[82%] h-[82%] object-contain drop-shadow-[0_20px_28px_rgba(20,18,16,0.34)]"
                          : "rtc-feature__pack relative z-10 w-[82%] h-[82%] object-cover rounded-[20px] border-2 border-[#fff9dc]/70 shadow-[0_20px_32px_rgba(20,18,16,0.38)]"
                      }
                    />
                    <span className="rtc-badge rtc-feature__badge">
                      {isBuyable ? "Available" : "Upcoming"}
                    </span>
                  </Link>

                  {/* Copy + Action */}
                  <div className="rtc-feature__copy text-left space-y-4">
                    <h2
                      id={isActive ? "pantry-spotlight-heading" : undefined}
                      className="zh-retro zh-retro--dark-bg text-[clamp(30px,4.2vw,54px)] leading-[0.96]"
                    >
                      Less to do.
                      <br />
                      More <em>&ldquo;this was YOU?&rdquo;</em>
                    </h2>

                    <p className="text-[16px] sm:text-[17.5px] text-[#fff9dc]/90 leading-[1.55] max-w-[46ch]">
                      {item.description
                        .toLowerCase()
                        .startsWith(item.name.toLowerCase())
                        ? item.description
                        : `${item.name} — ${item.description}`}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <span className="zoff-font-mono text-xs uppercase tracking-[0.14em] px-3 py-1.5 rounded-full bg-white/12 border border-white/25 text-[#fff9dc]">
                        {item.category}
                      </span>
                      {item.weight && (
                        <span className="zoff-font-mono text-xs uppercase tracking-[0.14em] px-3 py-1.5 rounded-full bg-[#ffdf23] text-[#141210] font-semibold">
                          {item.weight}
                        </span>
                      )}
                      {isBuyable && (
                        <span className="zoff-font-display text-2xl text-[#ffdf23] ml-1">
                          ₹{item.price.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-5 pt-2">
                      {isBuyable ? (
                        <button
                          type="button"
                          onClick={() => addToCart(item, item.weight, 1)}
                          className="zh-btn--paper"
                          tabIndex={isActive ? 0 : -1}
                        >
                          <ShoppingBag size={17} />
                          <span>
                            Add to bag · ₹{item.price.toLocaleString("en-IN")}
                          </span>
                        </button>
                      ) : (
                        <Link
                          href={href}
                          className="zh-btn--paper"
                          tabIndex={isActive ? 0 : -1}
                        >
                          <span>Preview {item.name.split(" ")[0]} pack</span>
                          <ArrowRight size={17} />
                        </Link>
                      )}
                      <Link
                        href="/products"
                        className="zh-textlink zh-textlink--light"
                        tabIndex={isActive ? 0 : -1}
                      >
                        <span>See the whole pantry</span>
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
