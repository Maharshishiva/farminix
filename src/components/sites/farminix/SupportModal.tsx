"use client";

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { CheckCircle2, Mail, Phone, X } from "lucide-react";
import {
  MANUFACTURER_DATA,
  SITE_HEADER_CONFIG,
  WHATSAPP_URL,
} from "@/lib/farminix/data";
import { WhatsAppIcon } from "./FarminixIcons";
import { useStore } from "./StoreContext";

export function SupportModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const {
    user,
    isSupportOpen,
    setIsSupportOpen,
    openAuthModal,
    supportRequests,
    submitSupportRequest,
  } = useStore();

  const [tab, setTab] = useState<"new" | "requests">("new");
  const [submittedRef, setSubmittedRef] = useState("");
  const [form, setForm] = useState({
    name: user?.name || "",
    mobile: user?.phone || "",
    email: user?.email || "",
    kind: "complaint" as "complaint" | "query" | "compliance",
    orderId: "",
    message: "",
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isSupportOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isSupportOpen]);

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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const created = submitSupportRequest(form);
    setSubmittedRef(created.id);
    setForm((prev) => ({ ...prev, message: "", orderId: "" }));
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
        <img src={SITE_HEADER_CONFIG.logoUrl} alt="Farminix" />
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
              supportRequests.length > 0 ? (
                <div className="space-y-3">
                  {supportRequests.map((req) => (
                    <div
                      key={req.id}
                      className="rounded-xl border-[1.5px] border-[#111111] bg-white p-4 text-xs space-y-1 shadow-[2px_2px_0_#111111]"
                    >
                      <div className="flex justify-between items-center font-bold text-[#111111]">
                        <span className="zoff-font-mono">{req.id}</span>
                        <span className="text-[#166534] bg-[#dff1dc] border border-[#111111] px-2.5 py-0.5 rounded-full">
                          {req.status}
                        </span>
                      </div>
                      <p className="text-[#4a4037]">{req.message}</p>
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
              )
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
                <fieldset className="support-form">
                  <div className="support-fields-row">
                    <label>
                      Your name
                      <input
                        autoComplete="name"
                        required
                        minLength={2}
                        maxLength={120}
                        value={form.name}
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
                        value={form.mobile}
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
                      value={form.email}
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
                    Submit request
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
