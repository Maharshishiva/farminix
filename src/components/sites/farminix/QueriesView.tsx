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
    "w-full mt-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 focus:border-purple-500 focus:ring-4 focus:ring-purple-100 outline-none transition";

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

      <div className="max-w-7xl mx-auto px-6 pt-12 grid lg:grid-cols-[0.75fr_1.25fr] gap-10 lg:gap-16 items-start">
        <aside className="space-y-8">
          <div className="flex gap-3 items-center text-purple-700">
            <span className="h-px w-10 bg-purple-500" />
            <span className="text-xs font-bold uppercase tracking-[0.18em]">
              A direct line to Farminix
            </span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900">
            {data.complianceTitle}
          </h2>
          <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
            {data.complianceBody}
          </p>

          <div className="flex items-start gap-3 rounded-2xl bg-purple-50 border border-purple-100 p-5">
            <ShieldCheck className="text-purple-600 shrink-0" size={22} />
            <p className="text-sm text-slate-600 leading-relaxed">
              {data.privacyNote}
            </p>
          </div>
        </aside>

        <section className="bg-white rounded-[2rem] border border-slate-200/80 p-6 md:p-9 shadow-xl shadow-purple-950/5">
          {referenceId ? (
            <div role="status" className="py-10 text-center">
              <CheckCircle2 size={48} className="mx-auto text-emerald-600" />
              <h2 className="text-2xl font-bold mt-5">Enquiry received</h2>
              <p className="text-slate-600 mt-3">{data.successMessage}</p>
              <p className="text-xs text-slate-500 mt-5 break-all">
                Reference: {referenceId}
              </p>
              <button
                type="button"
                className="mt-6 text-purple-700 font-bold"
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
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="flex justify-between items-center gap-4 mb-7">
                <h2 className="text-2xl font-bold text-slate-900">
                  {data.formHeading}
                </h2>
                <MessageCircle
                  className="text-purple-500 shrink-0"
                  size={26}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <label className="text-sm font-semibold text-slate-700">
                  Customer name <span className="text-purple-600">*</span>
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

                <label className="text-sm font-semibold text-slate-700">
                  Mobile number <span className="text-purple-600">*</span>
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

              <label className="block text-sm font-semibold text-slate-700">
                Email address{" "}
                <span className="font-normal text-slate-400">(optional)</span>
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

              <label className="block text-sm font-semibold text-slate-700">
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

              <label className="block text-sm font-semibold text-slate-700">
                Query or message <span className="text-purple-600">*</span>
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
                <span className="text-xs text-slate-400 mt-1.5 block">
                  {form.message.length}/5,000
                </span>
              </label>

              <button
                type="submit"
                className="store-button w-full sm:w-auto px-8 py-3.5 text-sm font-bold text-white"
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
