"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, Leaf } from "lucide-react";
import { ABOUT_PAGE_DATA } from "@/lib/farminix/data";

export function AboutView() {
  const router = useRouter();
  const data = ABOUT_PAGE_DATA;
  const [firstSentence, ...restHeadline] = data.headline.split(".");
  const secondPart = restHeadline.join(".").trim();

  return (
    <div className="store-information-page store-about-page w-full text-[#141210] bg-[#fbf7ee]">
      <div className="store-container pt-6 pb-2">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="zoff-btn-outline h-10 px-4 text-xs cursor-pointer"
          title="Go Back"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      <div className="store-container py-6 sm:py-10 space-y-16 sm:space-y-20">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-left">
            <span className="store-eyebrow">
              <Leaf size={14} />
              The Farminix story
            </span>

            <div className="space-y-4">
              <h1 className="zoff-heading-yellow text-4xl sm:text-6xl lg:text-7xl">
                {secondPart ? (
                  <>
                    {firstSentence}.{" "}
                    <span className="block text-[#4f1891] mt-1">
                      {secondPart}
                    </span>
                  </>
                ) : (
                  data.headline
                )}
              </h1>
              <p className="text-base sm:text-lg text-[#3d3833] font-medium leading-relaxed max-w-2xl">
                {data.subheadline}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-xs font-bold text-[#141210]">
              {data.tags.map((tag, idx) => (
                <div
                  key={tag}
                  className="px-4 py-2 rounded-full border border-[#e4dcc9]"
                  style={{
                    backgroundColor:
                      idx === 0 ? "#ffdf23" : idx === 1 ? "#dff1dc" : "#ffffff",
                  }}
                >
                  <span>{tag}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="w-full max-w-md aspect-square rounded-3xl bg-[#ffdf23] border border-[#e4dcc9] shadow-[0_18px_40px_-28px_rgba(20,18,16,0.25)] p-6 flex items-center justify-center">
              <Image
                src={data.heroImage}
                alt="Farminix Family Choice Rice 26 Kg"
                width={800}
                height={800}
                className="w-full h-full object-contain drop-shadow-xl"
              />
            </div>
          </div>
        </section>

        <section className="max-w-4xl mx-auto">
          <div className="bg-white p-7 sm:p-12 rounded-3xl border border-[#e4dcc9] shadow-[0_18px_40px_-28px_rgba(20,18,16,0.25)] space-y-7 text-left">
            <div className="border-b border-dashed border-[#141210]/20 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="zoff-font-mono text-[11px] font-bold uppercase tracking-widest text-[#4f1891]">
                  {data.founderTitle}
                </span>
                <h2 className="zoff-font-display text-2xl sm:text-3xl font-extrabold text-[#141210] mt-1">
                  A Note from the Heart of Farminix
                </h2>
              </div>
              <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#ffdf23] border border-[#141210] text-[#141210] zoff-font-mono text-[11px] font-bold w-fit">
                <span>{data.founderSubtitle}</span>
              </div>
            </div>

            <div className="space-y-5 text-sm sm:text-base text-[#3d3833] leading-relaxed font-normal">
              {data.founderLetter.split("\n\n").map((para, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? "font-bold text-[#141210] text-base sm:text-lg"
                      : ""
                  }
                >
                  {para}
                </p>
              ))}
              {data.founderQuote && (
                <blockquote className="p-5 rounded-2xl bg-[#f5efe4] border-l-4 border-[#4f1891] text-[#141210] font-semibold italic">
                  {data.founderQuote}
                </blockquote>
              )}
              {data.founderSignoff && (
                <p className="whitespace-pre-line">{data.founderSignoff}</p>
              )}
            </div>

            <div className="pt-6 border-t border-dashed border-[#141210]/20 space-y-1">
              <div className="text-sm font-black text-[#141210]">
                With endless gratitude &amp; love,
              </div>
              <div className="zoff-font-display text-xl font-extrabold text-[#4f1891]">
                The Farminix Team
              </div>
              <div className="zoff-font-mono text-xs text-[#4a4640]">
                {data.companyAddress}
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-8 text-left">
          <div className="max-w-2xl space-y-2">
            <span className="store-eyebrow">{data.processTitle}</span>
            <h2 className="zoff-heading-warm text-3xl sm:text-5xl mt-2">
              {data.processSubtitle}
            </h2>
            <p className="text-sm sm:text-base text-[#3d3833] font-medium pt-1">
              We eliminated long godown delays and middle-agent cartels to
              build a seamless farm-to-table path.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {data.processSteps.map((step, idx) => {
              const fills = ["#ffdf23", "#dff1dc", "#ede9fe", "#f5efe4"];
              return (
                <div
                  key={step.step}
                  className="bg-white rounded-2xl border border-[#e4dcc9] p-6 shadow-[0_10px_24px_-20px_rgba(20,18,16,0.2)] space-y-4"
                >
                  <div
                    className="w-12 h-12 rounded-xl border border-[#e4dcc9] flex items-center justify-center zoff-font-mono font-bold text-base"
                    style={{ backgroundColor: fills[idx % fills.length] }}
                  >
                    {step.step}
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="zoff-font-display text-lg font-extrabold text-[#141210]">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#3d3833] leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-8 text-left">
          <div className="max-w-2xl space-y-2">
            <span className="store-eyebrow">{data.philosophyTitle}</span>
            <h2 className="zoff-font-display text-3xl sm:text-4xl font-extrabold text-[#141210] mt-2">
              {data.philosophySubtitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.philosophyPillars.map((pillar) => (
              <div
                key={pillar.title}
                className="p-6 bg-white rounded-2xl border border-[#e4dcc9] shadow-[0_10px_24px_-20px_rgba(20,18,16,0.2)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="zoff-font-mono text-[11px] font-bold uppercase tracking-wider text-[#4f1891]">
                    {pillar.tag}
                  </div>
                  <h3 className="zoff-font-display text-lg font-extrabold text-[#141210]">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#3d3833] leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
                <div className="pt-3 border-t border-dashed border-[#141210]/15 zoff-font-mono text-[11px] font-bold text-[#1e8a4c]">
                  <span>{pillar.guarantee}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-[#4f1891] border border-[#e4dcc9] p-8 sm:p-14 text-[#fbf7ee] text-center shadow-[5px_5px_0_#4f1891]">
          <div className="max-w-3xl mx-auto space-y-5">
            <h2 className="zoff-heading-cream text-3xl sm:text-5xl">
              {data.calloutTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#fbf7ee]/80 max-w-xl mx-auto">
              {data.calloutDesc}
            </p>
            <div className="pt-6 border-t border-white/15 flex flex-wrap items-center justify-center gap-6 zoff-font-mono text-xs text-[#ffdf23]">
              <a
                href={`tel:${data.contactPhone}`}
                className="hover:underline font-bold"
              >
                {data.contactPhone}
              </a>
              <span className="text-white/40">•</span>
              <a
                href={`mailto:${data.contactEmail}`}
                className="hover:underline font-bold"
              >
                {data.contactEmail}
              </a>
              <span className="text-white/40">•</span>
              <span className="font-bold">{data.contactLocation}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
