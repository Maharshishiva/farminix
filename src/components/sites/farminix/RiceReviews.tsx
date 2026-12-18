"use client";

import { useEffect, useRef } from "react";
import type { ProductReview } from "@/types/farminix";
import { PRODUCTS } from "@/lib/farminix/data";

export function ReviewMarquee({
  reviews,
  title = "Customer reviews",
  compact = false,
}: {
  reviews: ProductReview[];
  title?: string;
  compact?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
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
      if (lastTime) {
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
          <article
            key={review.id}
            className="w-[min(360px,82vw)] shrink-0 rounded-2xl border-[1.5px] border-[#111111] bg-white p-6 text-left shadow-[3px_3px_0_#111111] flex flex-col justify-between"
          >
            <div>
              <div
                className="text-[#d97706] text-sm tracking-widest"
                aria-label={`${review.rating} out of 5 stars`}
              >
                {"★".repeat(Math.min(5, Math.max(0, Math.round(review.rating))))}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#2c241e] font-medium whitespace-pre-wrap break-words">
                “{review.comment}”
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-dashed border-[#111111]/15 flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-[#ffd426] border border-[#1a0d2e] zoff-font-mono text-xs font-bold flex items-center justify-center shrink-0">
                {initials}
              </span>
              <div>
                <p className="font-bold text-sm text-[#111111]">
                  {review.userName}
                </p>
                {review.date && (
                  <time
                    dateTime={review.date}
                    className="zoff-font-mono text-[10px] text-[#65594e]"
                  >
                    {review.date}
                  </time>
                )}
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
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <h2 className="zoff-heading-warm text-3xl sm:text-5xl">{title}</h2>
        <span className="review-count-label">
          {visibleReviews.length}{" "}
          {visibleReviews.length === 1 ? "CUSTOMER REVIEW" : "CUSTOMER REVIEWS"}
        </span>
      </div>

      <div
        className="review-marquee"
        aria-label={`${title}. Reviews move continuously.`}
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
  const rice = PRODUCTS.find((p) => p.id === "r1");
  const hasReviews = rice?.reviewsList?.some(
    (r) => r.enabled !== false && r.userName.trim() && r.comment.trim()
  );

  if (!rice || !hasReviews) return null;

  return (
    <section className="home-rice-reviews-section">
      <div className="store-container">
        <p className="home-rice-reviews-eyebrow">
          FARMINIX FAMILY CHOICE RICE
        </p>
        <ReviewMarquee
          reviews={rice.reviewsList}
          title="Word from the kitchen"
          compact
        />
      </div>
    </section>
  );
}
