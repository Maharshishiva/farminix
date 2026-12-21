"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useInView } from "@/hooks/useInView";

interface AcademyLesson {
  num: string;
  tag: string;
  title: string;
  href: string;
}

const ACADEMY_LESSONS: AcademyLesson[] = [
  {
    num: "01",
    tag: "Know Your Grain",
    title: "Family Choice Rice: soaking time, water ratio & open-pot fluffing",
    href: "/product/farminix-family-choice-rice",
  },
  {
    num: "02",
    tag: "Know Your Spice",
    title: "Guntur Red Chilly Powder: sun-dried colour & balanced pungency",
    href: "/product/red-chilly-powder",
  },
  {
    num: "03",
    tag: "Know Your Spice",
    title: "Turmeric powder: benefits, daily uses and why grinding purity matters",
    href: "/product/turmeric-powder",
  },
  {
    num: "04",
    tag: "Storage Guide",
    title: "Moisture-lock storage: keeping 26 Kg rice & whole spices fragrant longer",
    href: "/product/farminix-family-choice-rice",
  },
];

/* Mirrors Zoff's iconic #1F3A2E green chalkboard Academy banner with Farminix Royal Purple accents */
export function KitchenNotesSection() {
  const primaryHref = "/blog";
  const [bannerRef, isAuto] = useInView<HTMLDivElement>({ threshold: 0.3 });

  const [idx, setIdx] = useState(0);
  const [leavingIdx, setLeavingIdx] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);

  const selectLesson = (nextIndex: number) => {
    const normalized =
      ((nextIndex % ACADEMY_LESSONS.length) + ACADEMY_LESSONS.length) %
      ACADEMY_LESSONS.length;
    if (normalized === idx) return;
    setLeavingIdx(idx);
    setIdx(normalized);
  };

  const advanceNext = () => {
    setLeavingIdx(idx);
    setIdx((current) => (current + 1) % ACADEMY_LESSONS.length);
  };

  const totalText = `0${ACADEMY_LESSONS.length}`;

  useEffect(() => {
    if (leavingIdx === null) return;
    const clear = window.setTimeout(() => setLeavingIdx(null), 450);
    return () => window.clearTimeout(clear);
  }, [leavingIdx]);

  return (
    <section className="academy-section" aria-labelledby="kitchen-notes-heading">
      <div className="store-container">
        <div
          ref={bannerRef}
          className={`acad-banner${isAuto ? " is-auto" : ""}${paused ? " is-paused" : ""}`}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setPaused(false);
            }
          }}
        >
          {/* Left Chalkboard Heading + CTA */}
          <div className="acad-left">
            <div className="acad-head text-left">
              <p className="acad-eyebrow">Farminix Academy</p>
              <h2 id="kitchen-notes-heading">
                A little know-how.
                <br />
                <span className="acad-highlight">
                  A lot of flavour.
                  <svg
                    className="acad-chalkline"
                    viewBox="0 0 260 14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 10 C 65 3, 180 3, 257 9"
                      stroke="#f3df8a"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray="260"
                    />
                  </svg>
                </span>
              </h2>
              <p className="acad-sub">
                Quick, no-fuss guides on rice, spices, swaps and the dishes you
                actually cook.
              </p>
            </div>

            <Link href={primaryHref} className="acad-cta">
              <span>Read the pack guide</span>
              <ArrowRight size={17} />
            </Link>
          </div>

          {/* Right Ruled Index Note Card + Progress Bars */}
          <div className="acad-ticker">
            <div className="acad-ticker__stage">
              {ACADEMY_LESSONS.map((lesson, i) => {
                const isActive = i === idx;
                const isLeaving = i === leavingIdx && !isActive;
                return (
                  <Link
                    key={lesson.num}
                    href={lesson.href}
                    tabIndex={isActive ? 0 : -1}
                    aria-hidden={!isActive}
                    className={`acad-lesson ${isActive ? "is-active" : ""} ${
                      isLeaving ? "is-leaving" : ""
                    }`}
                  >
                    <div className="acad-lesson__meta">
                      <span>
                        LESSON {lesson.num} &middot; {lesson.tag.toUpperCase()}
                      </span>
                      <b>
                        {lesson.num}/{totalText}
                      </b>
                    </div>
                    <h3 className="acad-lesson__title">{lesson.title}</h3>
                    <span className="acad-lesson__go">
                      <span>Read the guide</span>
                      <ArrowRight size={14} className="acad-lesson__arrow" />
                    </span>
                  </Link>
                );
              })}
            </div>

            <div className="acad-dots" role="tablist" aria-label="Academy lessons">
              {ACADEMY_LESSONS.map((lesson, i) => {
                const isActive = i === idx;
                const isDone = i < idx;
                return (
                  <button
                    key={lesson.num}
                    type="button"
                    role="tab"
                    aria-label={`Lesson ${lesson.num}: ${lesson.title}`}
                    aria-selected={isActive}
                    aria-current={isActive ? "true" : undefined}
                    className={isDone ? "is-done" : undefined}
                    onClick={() => selectLesson(i)}
                  >
                    <span
                      aria-hidden="true"
                      className="acad-dot__fill"
                      onAnimationEnd={isActive ? advanceNext : undefined}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rotating Circular Chalk Stamp on Right */}
          <div className="acad-seal" aria-hidden="true">
            <svg viewBox="0 0 100 100" className="acad-seal__ring">
              <defs>
                <path
                  id="acad-seal-path"
                  d="M 50, 50 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
                />
              </defs>
              <text>
                <textPath href="#acad-seal-path" startOffset="0%">
                  COOK &bull; CLASS IS OPEN &bull; LEARN &bull;
                </textPath>
              </text>
            </svg>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="acad-seal__icon"
            >
              <path d="M5 12h14" />
              <path d="M6.5 12a5.5 5.5 0 0 0 11 0" />
              <path d="M9 19h6" />
              <path d="M12 17.5V19" />
              <path d="m14.5 12 3.5-6" />
              <circle cx="18.3" cy="5.5" r="1" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
