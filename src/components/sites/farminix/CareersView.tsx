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
    "mt-1.5 w-full rounded-xl border-[1.5px] border-[#111111]/30 bg-white px-4 py-3 text-sm text-[#111111] outline-none transition focus:border-[#111111] focus:shadow-[2px_2px_0_#111111]";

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
    <div className="store-information-page store-careers-page">
      <PageHero
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.subtitle}
      >
        <div className="mt-5">
          <a href="#apply" className="store-button">
            Apply now <ArrowRight size={17} />
          </a>
        </div>
      </PageHero>

      <section
        id="apply"
        className="store-container py-12 sm:py-16 grid lg:grid-cols-[.75fr_1.25fr] gap-8 lg:gap-12 items-start"
      >
        <div className="lg:sticky lg:top-28 rounded-3xl bg-[#240c42] border-2 border-[#1a0d2e] p-7 sm:p-9 text-[#faf5eb] shadow-[5px_5px_0_#ffd426]">
          <span className="w-12 h-12 rounded-2xl bg-[#ffd426] text-[#1a0d2e] border border-[#1a0d2e] flex items-center justify-center">
            <Briefcase className="w-6 h-6" />
          </span>
          <h2 className="mt-6 zoff-heading-cream text-3xl sm:text-4xl">
            {data.valuesTitle}
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#faf5eb]/80">
            {data.valuesDescription}
          </p>
          <div className="mt-7 pt-6 border-t border-white/15 text-xs leading-relaxed text-[#ffd426] flex gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{data.privacyNote}</span>
          </div>
        </div>

        <div className="rounded-3xl bg-white border-2 border-[#111111] p-5 sm:p-8 lg:p-10 shadow-[5px_5px_0_#111111]">
          {submitted ? (
            <div className="min-h-[400px] flex flex-col items-center justify-center text-center px-4">
              <span className="w-16 h-16 rounded-full bg-[#dff1dc] border-2 border-[#111111] text-[#15803d] flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </span>
              <h2 className="mt-5 zoff-font-display text-2xl font-extrabold text-[#111111]">
                {data.successTitle}
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#4a4037]">
                {data.successMessage}
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-7 text-sm font-extrabold text-[#4f1891] underline cursor-pointer"
              >
                Submit another application
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <h2 className="zoff-font-display text-2xl sm:text-3xl font-extrabold text-[#111111]">
                {data.formTitle}
              </h2>
              <p className="mt-2 text-sm text-[#65594e]">
                {data.formDescription}
              </p>

              <div className="mt-7 grid sm:grid-cols-2 gap-5">
                <label className="text-xs font-bold text-[#111111]">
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

                <label className="text-xs font-bold text-[#111111]">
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

                <label className="text-xs font-bold text-[#111111]">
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

                <label className="text-xs font-bold text-[#111111]">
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

                <label className="sm:col-span-2 text-xs font-bold text-[#111111]">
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

                <label className="sm:col-span-2 text-xs font-bold text-[#111111]">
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

                <label className="sm:col-span-2 text-xs font-bold text-[#111111]">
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
                className="store-button mt-7 w-full sm:w-auto px-8 cursor-pointer"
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
