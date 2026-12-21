"use client";

import { useEffect, useRef } from "react";
import type { ProductReview } from "@/types/farminix";
import { useStore } from "./StoreContext";

export function ReviewMarquee({
  reviews,
  title = "Word from the kitchen.",
  compact = false,
}: {
  reviews: ProductReview[];
  title?: string;
  compact?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const visibleReviews = reviews.filter(
    (r) =>
      r.source === "admin" &&
      r.enabled !== false &&
      r.userName.trim() &&
      r.comment.trim()
  );

  useEffect(() => {
    const track = trackRef.current;
    const group = track?.querySelector(".review-marquee-group");
    if (!track || !group) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    let offset = 0;
    let lastTime = 0;
    let rafId = 0;

    const tick = (now: number) => {
      if (lastTime && !pausedRef.current) {
        const dt = Math.min(now - lastTime, 50);
        const groupWidth = group.scrollWidth;
        if (groupWidth > 0) {
          offset = (offset + (dt / 1000) * 34) % groupWidth;
          track.style.transform = `translate3d(${-offset}px, 0, 0)`;
        }
      }
      lastTime = now;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [visibleReviews.length]);

  if (!visibleReviews.length) return null;

  const renderGroup = (isDuplicate = false) => (
    <div
      className="review-marquee-group"
      aria-hidden={isDuplicate || undefined}
    >
      {visibleReviews.map((review) => {
        const initials = review.userName
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0]?.toUpperCase() || "")
          .join("");

        return (
          <article key={review.id} className="review-card text-left">
            <div>
              <div
                className="text-[#e8a317] text-[15px] tracking-[0.14em]"
                aria-label={`${review.rating} out of 5 stars`}
              >
                {"★".repeat(Math.min(5, Math.max(0, Math.round(review.rating))))}
              </div>
              <div className="review-quote-row mt-3">
                <span className="review-quote-mark" aria-hidden="true">
                  &ldquo;
                </span>
                <blockquote className="zoff-font-serif text-[21px] sm:text-[23px] leading-[1.32] text-[#141210]">
                  {review.comment}&rdquo;
                </blockquote>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#e4dcc9] flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-[#4f1891] text-[#fff9dc] zoff-font-mono text-xs font-medium flex items-center justify-center shrink-0">
                {initials}
              </span>
              <div>
                <p className="font-semibold text-[15px] text-[#141210] leading-tight">
                  {review.userName}
                </p>
                <span className="zoff-font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4a4640]">
                  {review.date || "Verified kitchen"}
                </span>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );

  return (
    <section
      className={`${compact ? "" : "mt-12"} home-review-carousel`}
      aria-label={title}
    >
      <div className="flex flex-wrap items-end justify-between gap-3 mb-8">
        <h2 className="zh-retro">{title}</h2>
        <span className="review-count-label">
          {visibleReviews.length}{" "}
          {visibleReviews.length === 1 ? "customer review" : "customer reviews"}
        </span>
      </div>

      <div
        className="review-marquee"
        aria-label={`${title}. Reviews move continuously. Hover to pause.`}
        onMouseEnter={() => {
          pausedRef.current = true;
        }}
        onMouseLeave={() => {
          pausedRef.current = false;
        }}
        onFocusCapture={() => {
          pausedRef.current = true;
        }}
        onBlurCapture={() => {
          pausedRef.current = false;
        }}
      >
        <div ref={trackRef} className="review-marquee-track">
          {renderGroup(false)}
          {renderGroup(true)}
        </div>
      </div>
    </section>
  );
}

export function RiceReviews() {
  const { siteConfig } = useStore();
  const reviews: ProductReview[] = siteConfig.riceReviews
    .filter((r) => r.enabled !== false && r.author.trim() && r.text.trim())
    .map((r) => ({
      id: r.id,
      userName: r.author,
      rating: r.rating,
      comment: r.text,
      date: r.date,
      source: "admin",
      enabled: r.enabled,
    }));

  if (reviews.length === 0) return null;

  return (
    <section
      id="from-your-kitchens"
      className="reviews-section home-rice-reviews-section"
    >
      <div className="store-container">
        <p className="home-rice-reviews-eyebrow">
          Farminix Family Choice Rice
        </p>
        <ReviewMarquee
          reviews={reviews}
          title="Word from the kitchen."
          compact
        />
      </div>
    </section>
  );
}
