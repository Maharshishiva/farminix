"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, Briefcase, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { customerApi } from "@/lib/farminix/customerApi";
import { CAREERS_PAGE_DATA } from "@/lib/farminix/data";
import { PageHero } from "./PageHero";
import { useStore } from "./StoreContext";

function createCareerRequestId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `car-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function CareersView() {
  const { siteConfig } = useStore();
  const cfg = siteConfig.careersPage;
  const data = {
    ...CAREERS_PAGE_DATA,
    eyebrow: cfg.badge || CAREERS_PAGE_DATA.eyebrow,
    title: cfg.title || CAREERS_PAGE_DATA.title,
    subtitle: cfg.subtitle || CAREERS_PAGE_DATA.subtitle,
    formTitle: cfg.formHeading || CAREERS_PAGE_DATA.formTitle,
    submitButtonText: cfg.submitLabel || CAREERS_PAGE_DATA.submitButtonText,
    successMessage: cfg.successMessage || CAREERS_PAGE_DATA.successMessage,
  };
  const [submitted, setSubmitted] = useState(false);
  const [referenceId, setReferenceId] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [requestId, setRequestId] = useState(() => createCareerRequestId());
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
    "mt-1.5 w-full rounded-xl border border-[#e4dcc9] bg-white px-4 py-3 text-sm text-[#141210] outline-none transition focus:border-[#4f1891]";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setBusy(true);
    try {
      const res = await customerApi<{ ok: boolean; id: string }>("/api/careers", {
        method: "POST",
        body: JSON.stringify({
          requestId,
          ...form,
        }),
      });
      setReferenceId(res.id);
      setSubmitted(true);
      setRequestId(createCareerRequestId());
      setForm({
        fullName: "",
        email: "",
        phone: "",
        role: "",
        address: "",
        experience: "",
        description: "",
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to submit your application right now. Please try again."
      );
    } finally {
      setBusy(false);
    }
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
        <div className="lg:sticky lg:top-28 rounded-3xl bg-[#4f1891] border border-[#e4dcc9] p-7 sm:p-9 text-[#fbf7ee] border-[#ffdf23]/60">
          <span className="w-12 h-12 rounded-2xl bg-[#ffdf23] text-[#141210] border border-[#141210] flex items-center justify-center">
            <Briefcase className="w-6 h-6" />
          </span>
          <h2 className="mt-6 zoff-heading-cream text-3xl sm:text-4xl">
            {data.valuesTitle}
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#fbf7ee]/80">
            {data.valuesDescription}
          </p>
          <div className="mt-7 pt-6 border-t border-white/15 text-xs leading-relaxed text-[#ffdf23] flex gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{data.privacyNote}</span>
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-[#e4dcc9] p-5 sm:p-8 lg:p-10 shadow-[0_16px_36px_-26px_rgba(20,18,16,0.24)]">
          {!cfg.enabled ? (
            <div className="min-h-[300px] flex flex-col items-center justify-center text-center px-4">
              <span className="w-16 h-16 rounded-full bg-[#ffdf23] border border-[#141210] text-[#141210] flex items-center justify-center">
                <Briefcase className="w-7 h-7" />
              </span>
              <h2 className="mt-5 zoff-font-display text-2xl font-extrabold text-[#141210]">
                Applications are paused right now
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#3d3833]">
                We are not accepting new applications at the moment. Please check back soon for upcoming openings.
              </p>
            </div>
          ) : submitted ? (
            <div className="min-h-[400px] flex flex-col items-center justify-center text-center px-4">
              <span className="w-16 h-16 rounded-full bg-[#dff1dc] border border-[#e4dcc9] text-[#1e8a4c] flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </span>
              <h2 className="mt-5 zoff-font-display text-2xl font-extrabold text-[#141210]">
                {data.successTitle}
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#3d3833]">
                {data.successMessage}
              </p>
              {referenceId && (
                <p className="mt-2 zoff-font-mono text-xs font-bold text-[#4f1891]">
                  Reference: {referenceId}
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setReferenceId("");
                }}
                className="mt-7 text-sm font-extrabold text-[#4f1891] underline cursor-pointer"
              >
                Submit another application
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <h2 className="zoff-font-display text-2xl sm:text-3xl font-extrabold text-[#141210]">
                {data.formTitle}
              </h2>
              <p className="mt-2 text-sm text-[#4a4640]">
                {data.formDescription}
              </p>

              {errorMsg && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-[#c0261a] bg-[#fef2f2] px-4 py-3 text-xs font-semibold text-[#c0261a]"
                >
                  {errorMsg}
                </div>
              )}

              <div className="mt-7 grid sm:grid-cols-2 gap-5">
                <label className="text-xs font-bold text-[#141210]">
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

                <label className="text-xs font-bold text-[#141210]">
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

                <label className="text-xs font-bold text-[#141210]">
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

                <label className="text-xs font-bold text-[#141210]">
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

                <label className="sm:col-span-2 text-xs font-bold text-[#141210]">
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

                <label className="sm:col-span-2 text-xs font-bold text-[#141210]">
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

                <label className="sm:col-span-2 text-xs font-bold text-[#141210]">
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
                disabled={busy}
                className="store-button mt-7 w-full sm:w-auto px-8 cursor-pointer disabled:opacity-60"
              >
                {busy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting…
                  </>
                ) : (
                  <>
                    {data.submitButtonText}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
