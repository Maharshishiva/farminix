"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, Briefcase, CheckCircle2, ShieldCheck } from "lucide-react";
import { CAREERS_PAGE_DATA } from "@/lib/farminix/data";
import { PageHero } from "./PageHero";

export function CareersView() {
  const data = CAREERS_PAGE_DATA;
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "",
    address: "",
    experience: "",
    description: "",
  });

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition focus:border-purple-500 focus:ring-4 focus:ring-purple-100";

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setForm({
      fullName: "",
      email: "",
      phone: "",
      role: "",
      address: "",
      experience: "",
      description: "",
    });
  };

  return (
    <div className="store-information-page store-careers-page overflow-hidden">
      <PageHero
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.subtitle}
      >
        <a href="#apply" className="store-button">
          Apply now <ArrowRight size={17} />
        </a>
      </PageHero>

      <section
        id="apply"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid lg:grid-cols-[.75fr_1.25fr] gap-8 lg:gap-14 items-start"
      >
        <div className="lg:sticky lg:top-28 rounded-3xl bg-gradient-to-br from-purple-700 to-purple-950 p-7 sm:p-9 text-white shadow-xl">
          <span className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
            <Briefcase className="w-6 h-6" />
          </span>
          <h2 className="mt-6 text-2xl sm:text-3xl font-black tracking-tight">
            {data.valuesTitle}
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-purple-100">
            {data.valuesDescription}
          </p>
          <div className="mt-7 pt-7 border-t border-white/15 text-xs leading-relaxed text-purple-100 flex gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            {data.privacyNote}
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-8 lg:p-10 shadow-sm">
          {submitted ? (
            <div className="min-h-[440px] flex flex-col items-center justify-center text-center px-4">
              <span className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </span>
              <h2 className="mt-5 text-2xl font-black text-slate-900">
                {data.successTitle}
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                {data.successMessage}
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-7 text-sm font-black text-purple-700 hover:text-purple-900"
              >
                Submit another application
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                {data.formTitle}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                {data.formDescription}
              </p>

              <div className="mt-8 grid sm:grid-cols-2 gap-5">
                <label className="text-xs font-bold text-slate-700">
                  {data.fullNameLabel} *
                  <input
                    required
                    autoComplete="name"
                    value={form.fullName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, fullName: e.target.value }))
                    }
                    className={inputClass}
                  />
                </label>

                <label className="text-xs font-bold text-slate-700">
                  {data.emailLabel} *
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, email: e.target.value }))
                    }
                    className={inputClass}
                  />
                </label>

                <label className="text-xs font-bold text-slate-700">
                  {data.phoneLabel} *
                  <input
                    required
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, phone: e.target.value }))
                    }
                    className={inputClass}
                  />
                </label>

                <label className="text-xs font-bold text-slate-700">
                  {data.roleLabel} *
                  <select
                    required
                    value={form.role}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, role: e.target.value }))
                    }
                    className={inputClass}
                  >
                    <option value="">Select a role</option>
                    {data.jobRoles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="sm:col-span-2 text-xs font-bold text-slate-700">
                  {data.addressLabel} *
                  <textarea
                    required
                    autoComplete="street-address"
                    rows={3}
                    value={form.address}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, address: e.target.value }))
                    }
                    className={inputClass}
                  />
                </label>

                <label className="sm:col-span-2 text-xs font-bold text-slate-700">
                  {data.experienceLabel}
                  <textarea
                    rows={4}
                    value={form.experience}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, experience: e.target.value }))
                    }
                    className={inputClass}
                  />
                </label>

                <label className="sm:col-span-2 text-xs font-bold text-slate-700">
                  {data.descriptionLabel}
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    className={inputClass}
                  />
                </label>
              </div>

              <button
                type="submit"
                className="mt-7 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-purple-700 px-7 py-4 text-sm font-black text-white shadow-lg shadow-purple-700/20 hover:bg-purple-800 transition"
              >
                {data.submitButtonText}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
