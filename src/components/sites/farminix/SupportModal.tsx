"use client";

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CheckCircle2, Loader2, Mail, Phone, RefreshCw, X } from "lucide-react";
import {
  MANUFACTURER_DATA,
  SITE_HEADER_CONFIG,
  WHATSAPP_URL,
} from "@/lib/farminix/data";
import { WhatsAppIcon } from "./FarminixIcons";
import { useStore } from "./StoreContext";

function createRequestUuid() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function SupportModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const {
    user,
    isSupportOpen,
    setIsSupportOpen,
    openAuthModal,
    supportRequests,
    supportLoading,
    supportError,
    refreshSupportRequests,
    submitSupportRequest,
  } = useStore();

  const [tab, setTab] = useState<"new" | "requests">("new");
  const [submittedRef, setSubmittedRef] = useState("");
  const [requestId, setRequestId] = useState(() => createRequestUuid());
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [form, setForm] = useState<{
    name: string | null;
    mobile: string | null;
    email: string | null;
    kind: "complaint" | "query" | "compliance";
    orderId: string;
    message: string;
  }>({
    name: null,
    mobile: null,
    email: null,
    kind: "complaint",
    orderId: "",
    message: "",
  });

  const effectiveName = form.name ?? user?.name ?? "";
  const effectiveMobile = form.mobile ?? user?.phone ?? "";
  const effectiveEmail = form.email ?? user?.email ?? "";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isSupportOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isSupportOpen]);

  useEffect(() => {
    if (!isSupportOpen || tab !== "requests" || !user) return;
    void refreshSupportRequests();
  }, [isSupportOpen, tab, user, refreshSupportRequests]);

  if (!isSupportOpen) return null;

  const handleTabKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const next =
      e.key === "Home"
        ? "new"
        : e.key === "End" || tab === "new"
          ? "requests"
          : "new";
    setTab(next);
    document
      .getElementById(
        next === "new" ? "support-new-tab" : "support-history-tab"
      )
      ?.focus();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    setBusy(true);
    try {
      const created = await submitSupportRequest({
        ...form,
        name: effectiveName,
        mobile: effectiveMobile,
        email: effectiveEmail,
        requestId,
      });
      setSubmittedRef(created.id);
      setRequestId(createRequestUuid());
      setForm((prev) => ({ ...prev, message: "", orderId: "" }));
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Unable to submit your request. Please retry."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="support-dialog"
      aria-labelledby="support-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        setIsSupportOpen(false);
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) setIsSupportOpen(false);
      }}
    >
      <header className="support-heading">
        <Image
          src={SITE_HEADER_CONFIG.logoUrl}
          alt="Farminix"
          width={1141}
          height={325}
        />
        <button
          aria-label="Close support"
          type="button"
          onClick={() => setIsSupportOpen(false)}
        >
          <X size={21} />
        </button>
      </header>

      <div className="support-body">
        <h2 id="support-dialog-title">Farminix Support</h2>
        <p className="support-intro">
          Tell us about an order, payment, delivery or any other issue. Your
          request goes to the Farminix team.
        </p>
        <p className="support-hours">
          Support hours: {MANUFACTURER_DATA.supportHours}
        </p>

        <div className="support-contact-links">
          {WHATSAPP_URL && (
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>WhatsApp</span>
            </a>
          )}
          <a href={`tel:${MANUFACTURER_DATA.contactPhone.replace(/\s/g, "")}`}>
            <Phone size={18} />
            <span>
              Call us
              <small>{MANUFACTURER_DATA.contactPhone}</small>
            </span>
          </a>
          <a href={`mailto:${MANUFACTURER_DATA.contactEmail}`}>
            <Mail size={18} />
            <span>Email us</span>
          </a>
        </div>

        <div
          className="support-tabs"
          role="tablist"
          aria-label="Support options"
          onKeyDown={handleTabKeys}
        >
          <button
            type="button"
            role="tab"
            id="support-new-tab"
            tabIndex={tab === "new" ? 0 : -1}
            aria-selected={tab === "new"}
            aria-controls="support-new-panel"
            onClick={() => setTab("new")}
          >
            New request
          </button>
          <button
            type="button"
            role="tab"
            id="support-history-tab"
            tabIndex={tab === "requests" ? 0 : -1}
            aria-selected={tab === "requests"}
            aria-controls="support-history-panel"
            onClick={() => setTab("requests")}
          >
            My requests
          </button>
        </div>

        {tab === "requests" ? (
          <div
            role="tabpanel"
            id="support-history-panel"
            aria-labelledby="support-history-tab"
          >
            {user ? (
              <div className="mt-4 space-y-3">
                <div className="flex justify-end">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4f1891] hover:underline cursor-pointer"
                    onClick={() => void refreshSupportRequests()}
                    disabled={supportLoading}
                  >
                    <RefreshCw
                      size={13}
                      className={supportLoading ? "animate-spin" : ""}
                    />
                    Refresh
                  </button>
                </div>

                {supportError && (
                  <div className="customer-auth-error" role="alert">
                    <p>{supportError}</p>
                  </div>
                )}

                {supportLoading && supportRequests.length === 0 ? (
                  <div className="support-empty">
                    <Loader2 className="animate-spin text-[#4f1891]" size={24} />
                    <p>Loading your support requests…</p>
                  </div>
                ) : supportRequests.length > 0 ? (
                  <div className="space-y-3">
                    {supportRequests.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-xl border border-[#e4dcc9] bg-white p-4 text-xs space-y-2"
                      >
                        <div className="flex justify-between items-center gap-2 font-bold text-[#141210]">
                          <span className="zoff-font-mono truncate">
                            {req.id}
                          </span>
                          <span className="text-[#166534] bg-[#dff1dc] border border-[#138a44]/30 px-2.5 py-0.5 rounded-full shrink-0 capitalize">
                            {req.status}
                          </span>
                        </div>
                        <p className="text-[#4a4640] whitespace-pre-wrap">
                          {req.message}
                        </p>
                        {req.publicReply && (
                          <div className="rounded-lg bg-[#f5efe4] border border-[#e4dcc9] p-3 text-[#141210]">
                            <strong className="block text-[11px] uppercase tracking-wider text-[#4f1891] mb-1">
                              Farminix Team Reply
                            </strong>
                            <p className="whitespace-pre-wrap">
                              {req.publicReply}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="support-empty">
                    <h3>No requests yet</h3>
                    <p>
                      Submit a request in the New request tab whenever you need
                      assistance.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="support-empty">
                <h3>Keep track of your requests</h3>
                <p>
                  Log in to view requests sent from your account and replies
                  from the team.
                </p>
                <button
                  type="button"
                  className="store-button"
                  onClick={() => {
                    setIsSupportOpen(false);
                    openAuthModal("support");
                  }}
                >
                  Log in / Create account
                </button>
              </div>
            )}
          </div>
        ) : (
          <div
            role="tabpanel"
            id="support-new-panel"
            aria-labelledby="support-new-tab"
          >
            {submittedRef ? (
              <div className="support-received" role="status">
                <CheckCircle2 size={35} />
                <h3>Request received</h3>
                <p>
                  Your issue has been saved for the Farminix team. Keep this
                  reference for follow-up.
                </p>
                <strong className="support-reference">{submittedRef}</strong>
                <p>
                  {user
                    ? "Check My requests for status updates and a reply from the team."
                    : "The team can follow up using the mobile number or email you provided."}
                </p>
                <button
                  type="button"
                  className="store-button"
                  onClick={() => setSubmittedRef("")}
                >
                  Report another issue
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {submitError && (
                  <div className="customer-auth-error" role="alert">
                    <p>{submitError}</p>
                  </div>
                )}
                <fieldset className="support-form" disabled={busy}>
                  <div className="support-fields-row">
                    <label>
                      Your name
                      <input
                        autoComplete="name"
                        required
                        minLength={2}
                        maxLength={120}
                        value={effectiveName}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, name: e.target.value }))
                        }
                      />
                    </label>
                    <label>
                      Mobile number
                      <input
                        type="tel"
                        autoComplete="tel"
                        required
                        minLength={10}
                        maxLength={24}
                        value={effectiveMobile}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, mobile: e.target.value }))
                        }
                      />
                    </label>
                  </div>

                  <label>
                    Email <small>(optional)</small>
                    <input
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                      value={effectiveEmail}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, email: e.target.value }))
                      }
                    />
                  </label>

                  <label>
                    What do you need help with?
                    <select
                      value={form.kind}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          kind: e.target.value as
                            | "complaint"
                            | "query"
                            | "compliance",
                        }))
                      }
                    >
                      <option value="complaint">
                        Order, payment, delivery or product issue
                      </option>
                      <option value="query">General question</option>
                      <option value="compliance">Compliance concern</option>
                    </select>
                  </label>

                  {user && (
                    <label>
                      Order reference <small>(optional)</small>
                      <input
                        value={form.orderId}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, orderId: e.target.value }))
                        }
                      />
                    </label>
                  )}

                  <label>
                    Describe your issue
                    <textarea
                      required
                      minLength={5}
                      maxLength={5000}
                      value={form.message}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, message: e.target.value }))
                      }
                    />
                    <small>{form.message.length}/5,000 characters</small>
                  </label>

                  <button type="submit" className="store-button support-submit">
                    {busy ? (
                      <>
                        <Loader2 className="animate-spin" size={18} />
                        Submitting…
                      </>
                    ) : (
                      "Submit request"
                    )}
                  </button>
                </fieldset>
              </form>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
