"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Leaf } from "lucide-react";
import { ABOUT_PAGE_DATA } from "@/lib/farminix/data";

export function AboutView() {
  const router = useRouter();
  const data = ABOUT_PAGE_DATA;
  const [firstSentence, ...restHeadline] = data.headline.split(".");
  const secondPart = restHeadline.join(".").trim();

  return (
    <div className="store-information-page store-about-page w-full text-slate-900 overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden z-0"
        aria-hidden="true"
      >
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-purple-300/25 rounded-full blur-3xl animate-pulse-glow" />
        <div
          className="absolute top-1/3 -right-32 w-[30rem] h-[30rem] bg-indigo-200/20 rounded-full blur-3xl animate-pulse-glow"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute bottom-10 left-1/4 w-[28rem] h-[28rem] bg-amber-100/30 rounded-full blur-3xl animate-pulse-glow"
          style={{ animationDelay: "4s" }}
        />
      </div>

      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white shadow-2xs border border-gray-200/80 hover:bg-purple-50 text-slate-700 hover:text-[#7C3AED] text-xs font-bold transition-all cursor-pointer group"
          title="Go Back"
        >
          <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:text-[#7C3AED] group-hover:-translate-x-0.5 transition-transform" />
          <span>Back</span>
        </button>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12 space-y-20 sm:space-y-24">
        <section className="store-about-hero grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center pt-2 sm:pt-4">
          <div className="lg:col-span-7 space-y-6 text-left">
            <span className="store-eyebrow">
              <Leaf size={15} />
              The Farminix story
            </span>

            <div className="space-y-3">
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08] text-slate-900">
                {secondPart ? (
                  <>
                    {firstSentence}.{" "}
                    <span className="block bg-gradient-to-r from-[#7C3AED] via-purple-600 to-indigo-600 bg-clip-text text-transparent drop-shadow-sm">
                      {secondPart}
                    </span>
                  </>
                ) : (
                  <span className="block bg-gradient-to-r from-[#7C3AED] via-purple-600 to-indigo-600 bg-clip-text text-transparent drop-shadow-sm">
                    {data.headline}
                  </span>
                )}
              </h1>
              <p className="text-base sm:text-xl text-slate-600 font-medium leading-relaxed max-w-2xl pt-2">
                {data.subheadline}
              </p>
            </div>

            <div className="pt-2 flex flex-wrap gap-3 sm:gap-4 text-xs font-bold text-slate-700">
              {data.tags.map((tag, idx) => (
                <div
                  key={tag}
                  className={`px-3.5 py-2 rounded-xl border ${
                    idx === 0
                      ? "bg-purple-50/80 border-purple-100/80"
                      : idx === 1
                        ? "bg-amber-50/80 border-amber-100/80"
                        : "bg-emerald-50/80 border-emerald-100/80"
                  }`}
                >
                  <span>{tag}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 store-about-product">
            <img
              src={data.heroImage}
              alt="Farminix Family Choice Rice 26 Kg"
            />
          </div>
        </section>

        <section className="relative max-w-4xl mx-auto">
          <div className="absolute -inset-2 bg-gradient-to-r from-purple-200/40 via-amber-100/40 to-purple-200/40 rounded-3xl blur-xl -z-10" />
          <div className="bg-gradient-to-br from-white via-[#FCFCFE] to-purple-50/30 p-8 sm:p-14 rounded-3xl border border-purple-100 shadow-xl space-y-8 text-left relative overflow-hidden">
            <div className="border-b border-purple-100/80 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-black uppercase tracking-widest text-[#7C3AED]">
                  {data.founderTitle}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                  A Note from the Heart of Farminix
                </h2>
              </div>
              <div className="inline-flex items-center px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold w-fit">
                <span>{data.founderSubtitle}</span>
              </div>
            </div>

            <div className="space-y-5 text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
              {data.founderLetter.split("\n\n").map((para, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? "font-semibold text-slate-900 text-base sm:text-lg"
                      : ""
                  }
                >
                  {para}
                </p>
              ))}
              {data.founderQuote && (
                <p className="p-4 sm:p-5 rounded-2xl bg-purple-50/70 border-l-4 border-[#7C3AED] text-slate-800 font-medium italic">
                  {data.founderQuote}
                </p>
              )}
              {data.founderSignoff && (
                <p className="whitespace-pre-line">{data.founderSignoff}</p>
              )}
            </div>

            <div className="pt-6 border-t border-purple-100/80 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="space-y-1">
                <div className="text-sm font-black text-slate-900">
                  With endless gratitude &amp; love,
                </div>
                <div className="text-lg font-black text-[#7C3AED] font-serif italic">
                  The Farminix Team
                </div>
                <div className="text-xs text-slate-500 font-semibold">
                  {data.companyAddress}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-10 text-left">
          <div className="max-w-2xl space-y-2">
            <span className="text-[11px] font-black uppercase tracking-widest text-[#7C3AED]">
              {data.processTitle}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {data.processSubtitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-medium">
              We eliminated long godown delays and middle-agent cartels to
              build a seamless farm-to-table path.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative pt-4">
            {data.processSteps.map((step, idx) => {
              const badgeStyles = [
                "bg-amber-100 text-amber-700",
                "bg-purple-100 text-[#7C3AED]",
                "bg-indigo-100 text-indigo-700",
                "bg-emerald-100 text-emerald-700",
              ];
              return (
                <div key={step.step} className="relative space-y-4 group">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shadow-md group-hover:scale-110 transition-transform ${
                      badgeStyles[idx % badgeStyles.length]
                    }`}
                  >
                    {step.step}
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-10 text-left">
          <div className="max-w-2xl space-y-2">
            <span className="text-[11px] font-black uppercase tracking-widest text-[#7C3AED]">
              {data.philosophyTitle}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {data.philosophySubtitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {data.philosophyPillars.map((pillar, idx) => {
              const colorClasses = [
                "text-[#7C3AED]",
                "text-emerald-700",
                "text-amber-700",
                "text-indigo-700",
              ];
              return (
                <div
                  key={pillar.title}
                  className="group p-6 bg-white rounded-3xl border border-slate-200/80 shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 preserve-3d flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div
                      className={`text-[11px] font-extrabold uppercase tracking-wider ${
                        colorClasses[idx % colorClasses.length]
                      }`}
                    >
                      {pillar.tag}
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      {pillar.desc}
                    </p>
                  </div>
                  <div
                    className={`pt-4 text-[11px] font-bold ${
                      colorClasses[idx % colorClasses.length]
                    }`}
                  >
                    <span>{pillar.guarantee}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-8 sm:p-14 text-white text-center shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              {data.calloutTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 font-medium max-w-xl mx-auto">
              {data.calloutDesc}
            </p>
            <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-300">
              <a
                href={`tel:${data.contactPhone}`}
                className="hover:text-white transition-colors font-semibold"
              >
                {data.contactPhone}
              </a>
              <span className="text-slate-600">•</span>
              <a
                href={`mailto:${data.contactEmail}`}
                className="hover:text-white transition-colors font-semibold"
              >
                {data.contactEmail}
              </a>
              <span className="text-slate-600">•</span>
              <span className="font-semibold">{data.contactLocation}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
