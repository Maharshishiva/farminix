"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PRODUCTS } from "@/lib/farminix/data";
import { parseHowToUseStep } from "@/lib/farminix/utils";

/* Mirrors Zoff's iconic #1F3A2E green chalkboard "ZOFF Academy" banner */
export function KitchenNotesSection() {
  const rice = PRODUCTS.find((p) => p.id === "r1");
  const lessons = [
    ...(rice?.howToUse || []).map((step, i) => {
      const parsed = parseHowToUseStep(step, i);
      return {
        num: `0${i + 1}`,
        tag: "Cooking Method",
        title: parsed.title,
        body: parsed.desc,
      };
    }),
    {
      num: "04",
      tag: "Storage Tip",
      title: "Keep grains fresh longer",
      body:
        rice?.storageInstructions ||
        "Store bags off the ground in a hygienic, cool, dry place away from sunlight and moisture.",
    },
  ];

  const [idx, setIdx] = useState(0);
  const current = lessons[idx] || lessons[0];

  const prev = () => setIdx((p) => (p - 1 + lessons.length) % lessons.length);
  const next = () => setIdx((p) => (p + 1) % lessons.length);

  return (
    <section className="academy-section" aria-labelledby="kitchen-notes-heading">
      <div className="store-container">
        <div className="acad-banner">
          {/* Left Chalk Heading */}
          <div className="space-y-4 text-left">
            <p className="zh-eyebrow text-[#f3df8a]">Farminix Kitchen Notes</p>
            <h2
              id="kitchen-notes-heading"
              className="zoff-font-display text-[clamp(36px,4.5vw,56px)] leading-[1.03] text-[#f4efe2]"
            >
              A little know-how.{" "}
              <span className="text-[#f3df8a] zh-underlined block">
                A lot of flavour.
              </span>
            </h2>
            <p className="zoff-font-serif italic text-[22px] text-[#f4efe2]/85 leading-[1.35] max-w-[36ch]">
              Simple prep guides straight from our Family Choice Rice pack so
              every pot turns out fluffy and fragrant.
            </p>
            <div className="pt-2">
              <Link
                href="/product/farminix-family-choice-rice"
                className="zh-btn--paper"
              >
                <span>View full pack guide</span>
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>

          {/* Right Interactive Lesson Card */}
          <div className="rounded-[20px] border border-[#f4efe2]/20 bg-white/8 backdrop-blur-[2px] p-6 sm:p-8 flex flex-col justify-between min-h-[250px] text-left">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="zoff-font-mono text-[11px] uppercase tracking-[0.16em] text-[#f3df8a]">
                  {current.tag}
                </span>
                <span className="zoff-font-mono text-xs text-[#f4efe2]/70">
                  {current.num} / 0{lessons.length}
                </span>
              </div>

              <div className="mt-4 flex items-start gap-4">
                <span className="zoff-font-display text-5xl leading-none text-[#f3df8a]/90 shrink-0">
                  {current.num}
                </span>
                <div>
                  <h3 className="text-[22px] font-semibold text-[#f4efe2] tracking-[-0.015em]">
                    {current.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] text-[#f4efe2]/85 leading-[1.6]">
                    {current.body}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#f4efe2]/15 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {lessons.map((lesson, i) => (
                  <button
                    key={lesson.num}
                    type="button"
                    aria-label={`Show guide ${i + 1}: ${lesson.title}`}
                    aria-current={i === idx ? "true" : undefined}
                    onClick={() => setIdx(i)}
                    className={`h-2 rounded-full transition-all ${
                      i === idx
                        ? "w-8 bg-[#f3df8a]"
                        : "w-2 bg-[#f4efe2]/30 hover:bg-[#f4efe2]/60"
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prev}
                  className="w-10 h-10 rounded-full border border-[#f4efe2]/30 text-[#f4efe2] hover:bg-[#f3df8a] hover:text-[#141210] hover:border-[#f3df8a] grid place-items-center transition-colors"
                  aria-label="Previous note"
                >
                  <ArrowLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="w-10 h-10 rounded-full border border-[#f4efe2]/30 text-[#f4efe2] hover:bg-[#f3df8a] hover:text-[#141210] hover:border-[#f3df8a] grid place-items-center transition-colors"
                  aria-label="Next note"
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
