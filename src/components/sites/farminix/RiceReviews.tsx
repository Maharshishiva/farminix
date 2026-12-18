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

    let offset = 0;
    let lastTime = 0;
    let rafId = 0;

    const tick = (now: number) => {
      if (lastTime) {
        const dt = Math.min(now - lastTime, 50);
        const groupWidth = group.scrollWidth;
        if (groupWidth > 0) {
          offset = (offset + (dt / 1000) * 36) % groupWidth;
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
      {visibleReviews.map((review) => (
        <article
          key={review.id}
          className="w-[min(370px,82vw)] shrink-0 rounded-[26px] border border-[#eadfce] bg-[#fffdf8] p-6 sm:p-7 text-left shadow-[0_12px_40px_rgba(69,43,30,.06)]"
        >
          <div
            className="text-amber-500"
            aria-label={`${review.rating} out of 5 stars`}
          >
            {"★".repeat(Math.min(5, Math.max(0, Math.round(review.rating))))}
          </div>
          <p className="mt-3 text-[15px] leading-relaxed text-[#392c23] whitespace-pre-wrap break-words">
            “{review.comment}”
          </p>
          <p className="mt-5 font-bold text-slate-900">{review.userName}</p>
          {review.date && (
            <time dateTime={review.date} className="text-xs text-slate-500">
              {review.date}
            </time>
          )}
        </article>
      ))}
    </div>
  );

  return (
    <section
      className={`${compact ? "" : "mt-12"} home-review-carousel`}
      aria-label={title}
    >
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#392c23]">
            {title}
          </h2>
        </div>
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
