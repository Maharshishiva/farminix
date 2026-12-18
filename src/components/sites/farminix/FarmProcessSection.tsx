"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Minus, Plus, ShieldCheck } from "lucide-react";
import { ABOUT_PAGE_DATA } from "@/lib/farminix/data";

export function FarmProcessSection() {
  const router = useRouter();
  const [openStep, setOpenStep] = useState(0);

  return (
    <>
      <section
        className="bg-[#240c42] text-[#faf5eb] border-t-[1.5px] border-[#1a0d2e] store-section"
        aria-labelledby="farm-process-heading"
      >
        <div className="store-container">
          <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-10 lg:gap-14 items-start">
            <div className="space-y-6 text-left">
              <h2
                id="farm-process-heading"
                className="zoff-heading-cream text-4xl sm:text-5xl lg:text-6xl"
              >
                From soil to{" "}
                <span className="text-[#ffd426]">dining table.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#faf5eb]/80 max-w-lg leading-relaxed">
                {ABOUT_PAGE_DATA.subheadline}
              </p>

              <div className="relative rounded-2xl overflow-hidden border-[1.5px] border-[#ffd426]/60 bg-[#138a44] p-4 sm:p-5 shadow-[4px_4px_0_#ffd426]">
                <div className="grid grid-cols-[minmax(0,1fr)_108px] sm:grid-cols-[1fr_140px] gap-3.5 sm:gap-4 items-center">
                  <div className="min-w-0">
                    <span className="zoff-font-mono text-[10px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#ffd426]">
                      Sortex Milled in Guntur
                    </span>
                    <h3 className="zoff-font-display text-xl sm:text-2xl font-extrabold text-white mt-1 leading-tight sm:leading-normal">
                      Zero synthetic polish.
                    </h3>
                    <p className="text-xs text-white/90 mt-1.5 leading-relaxed">
                      Direct harvests packed in 26 Kg moisture-lock sacks for
                      honest nutrition.
                    </p>
                  </div>
                  <div className="w-[108px] sm:w-full h-32 sm:h-28 rounded-xl bg-[#faf5eb] border-[1.5px] border-[#111111] p-2 flex items-center justify-center shrink-0">
                    <img
                      src="/sites/farminix/farminix_rice_front.webp"
                      alt="Farminix Family Choice Rice Pack"
                      className="h-full w-auto object-contain"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => router.push("/about")}
                className="zoff-btn-yellow cursor-pointer"
              >
                <span>Read our story</span>
                <ArrowRight size={17} />
              </button>
            </div>

            <div className="space-y-3">
              {ABOUT_PAGE_DATA.processSteps.map((item, idx) => {
                const isOpen = openStep === idx;
                return (
                  <div
                    key={item.step}
                    className={`rounded-2xl border-[1.5px] transition-colors ${
                      isOpen
                        ? "border-[#ffd426] bg-white/10"
                        : "border-white/15 bg-white/[0.03] hover:border-white/30"
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenStep(isOpen ? -1 : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`zoff-font-mono text-xs font-bold px-2.5 py-1 rounded-full ${
                            isOpen
                              ? "bg-[#ffd426] text-[#1a0d2e]"
                              : "bg-white/10 text-[#ffd426]"
                          }`}
                        >
                          {item.step}
                        </span>
                        <span className="zoff-font-display text-lg sm:text-xl font-extrabold text-white">
                          {item.title}
                        </span>
                      </div>
                      <span className="w-8 h-8 rounded-full border border-white/25 flex items-center justify-center shrink-0 text-[#ffd426]">
                        {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 text-sm text-[#faf5eb]/85 leading-relaxed pl-[62px]">
                        {item.desc}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section
        className="bg-[#dff1dc] border-t-[1.5px] border-[#111111] store-section"
        aria-labelledby="philosophy-strip-heading"
      >
        <div className="store-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 zoff-font-mono text-[11px] font-bold uppercase tracking-[0.14em] bg-white border border-[#111111] px-3 py-1 rounded-full mb-3">
                <ShieldCheck size={13} className="text-[#15803d]" />
                {ABOUT_PAGE_DATA.philosophyTitle}
              </span>
              <h2
                id="philosophy-strip-heading"
                className="zoff-font-display text-3xl sm:text-5xl font-extrabold text-[#111111] tracking-tight"
              >
                {ABOUT_PAGE_DATA.philosophySubtitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => router.push("/manufacturer")}
              className="store-text-link self-start md:self-auto cursor-pointer"
            >
              <span>Manufacturing specs</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ABOUT_PAGE_DATA.philosophyPillars.map((pillar) => (
              <article
                key={pillar.title}
                className="bg-white rounded-2xl border-[1.5px] border-[#111111] p-5 shadow-[3px_3px_0_#111111] flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="zoff-font-mono text-[10px] font-bold uppercase tracking-wider text-[#4f1891]">
                    {pillar.tag}
                  </span>
                  <h3 className="zoff-font-display text-lg font-extrabold text-[#111111] mt-1.5">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-[#4a4037] leading-relaxed mt-2">
                    {pillar.desc}
                  </p>
                </div>
                <div className="pt-3 border-t border-dashed border-[#111111]/20 flex items-center justify-between">
                  <span className="zoff-font-mono text-[11px] font-bold text-[#15803d]">
                    {pillar.guarantee}
                  </span>
                  <ArrowRight size={14} className="text-[#111111]" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
