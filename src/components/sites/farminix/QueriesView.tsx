"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, MessageCircle, ShieldCheck } from "lucide-react";
import { QUERIES_PAGE_DATA } from "@/lib/farminix/data";
import { PageHero } from "./PageHero";

export function QueriesView() {
  const data = QUERIES_PAGE_DATA;
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    email: "",
    kind: "query",
    message: "",
  });
  const [referenceId, setReferenceId] = useState("");

  const inputClass =
    "w-full mt-1.5 rounded-xl border border-[#e4dcc9]/30 bg-white px-4 py-3 text-sm text-[#141210] focus:border-[#141210] focus:border-[#e4dcc9] outline-none transition";

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const id = `ENQ-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    setReferenceId(id);
  };

  return (
    <div className="store-information-page store-queries-page min-h-[75vh] pb-16">
      <PageHero
        eyebrow={data.badge}
        title={data.title}
        description={data.subtitle}
      />

      <div className="store-container pt-12 grid lg:grid-cols-[0.75fr_1.25fr] gap-10 lg:gap-14 items-start">
        <aside className="space-y-6">
          <div className="flex gap-3 items-center text-[#4f1891]">
            <span className="h-[2px] w-10 bg-[#4f1891]" />
            <span className="zoff-font-mono text-xs font-bold uppercase tracking-[0.16em]">
              A direct line to Farminix
            </span>
          </div>

          <h2 className="zoff-font-display text-3xl font-extrabold text-[#141210]">
            {data.complianceTitle}
          </h2>
          <p className="text-[#3d3833] leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
            {data.complianceBody}
          </p>

          <div className="flex items-start gap-3 rounded-2xl bg-[#dff1dc] border border-[#e4dcc9] p-5 shadow-[0_10px_24px_-20px_rgba(20,18,16,0.2)]">
            <ShieldCheck className="text-[#1e8a4c] shrink-0" size={22} />
            <p className="text-sm text-[#141210] leading-relaxed font-medium">
              {data.privacyNote}
            </p>
          </div>
        </aside>

        <section className="bg-white rounded-3xl border border-[#e4dcc9] p-6 md:p-9 shadow-[0_16px_36px_-26px_rgba(20,18,16,0.24)]">
          {referenceId ? (
            <div role="status" className="py-10 text-center">
              <CheckCircle2 size={48} className="mx-auto text-[#1e8a4c]" />
              <h2 className="zoff-font-display text-2xl font-extrabold mt-5">
                Enquiry received
              </h2>
              <p className="text-[#3d3833] mt-3 text-sm">{data.successMessage}</p>
              <p className="zoff-font-mono text-xs text-[#141210] mt-5 inline-block bg-[#ffdf23] border border-[#141210] px-4 py-1.5 rounded-full font-bold">
                Reference: {referenceId}
              </p>
              <div>
                <button
                  type="button"
                  className="mt-6 text-[#4f1891] font-extrabold underline cursor-pointer"
                  onClick={() => {
                    setReferenceId("");
                    setForm({
                      name: "",
                      mobile: "",
                      email: "",
                      kind: "query",
                      message: "",
                    });
                  }}
                >
                  Send another enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="flex justify-between items-center gap-4 mb-6">
                <h2 className="zoff-font-display text-2xl font-extrabold text-[#141210]">
                  {data.formHeading}
                </h2>
                <MessageCircle
                  className="text-[#4f1891] shrink-0"
                  size={26}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <label className="text-sm font-bold text-[#141210]">
                  Customer name <span className="text-[#4f1891]">*</span>
                  <input
                    required
                    minLength={2}
                    maxLength={120}
                    autoComplete="name"
                    className={inputClass}
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                  />
                </label>

                <label className="text-sm font-bold text-[#141210]">
                  Mobile number <span className="text-[#4f1891]">*</span>
                  <input
                    required
                    type="tel"
                    autoComplete="tel"
                    maxLength={24}
                    className={inputClass}
                    value={form.mobile}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, mobile: e.target.value }))
                    }
                  />
                </label>
              </div>

              <label className="block text-sm font-bold text-[#141210]">
                Email address{" "}
                <span className="font-normal text-[#4a4640]">(optional)</span>
                <input
                  type="email"
                  maxLength={254}
                  autoComplete="email"
                  className={inputClass}
                  value={form.email}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, email: e.target.value }))
                  }
                />
              </label>

              <label className="block text-sm font-bold text-[#141210]">
                Enquiry topic
                <select
                  className={inputClass}
                  value={form.kind}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, kind: e.target.value }))
                  }
                >
                  <option value="query">General query</option>
                  <option value="complaint">Complaint</option>
                  <option value="compliance">Compliance query</option>
                </select>
              </label>

              <label className="block text-sm font-bold text-[#141210]">
                Query or message <span className="text-[#4f1891]">*</span>
                <textarea
                  required
                  minLength={5}
                  maxLength={5000}
                  rows={5}
                  className={inputClass}
                  value={form.message}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, message: e.target.value }))
                  }
                />
                <span className="zoff-font-mono text-xs text-[#4a4640] mt-1.5 block">
                  {form.message.length}/5,000
                </span>
              </label>

              <button
                type="submit"
                className="store-button w-full sm:w-auto px-8 cursor-pointer"
              >
                {data.submitLabel}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
