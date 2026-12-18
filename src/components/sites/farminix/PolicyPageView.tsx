"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, FileText, RotateCcw, Share2, ShieldCheck } from "lucide-react";
import type { PolicyDoc } from "@/types/farminix";
import { LEGAL_POLICIES } from "@/lib/farminix/data";
import { PageHero } from "./PageHero";
import { useStore } from "./StoreContext";

const POLICY_ICONS = {
  refund: RotateCcw,
  privacy: ShieldCheck,
  terms: FileText,
};

export function PolicyPageView({ policy }: { policy: PolicyDoc }) {
  const { setIsSupportOpen } = useStore();
  const [sharing, setSharing] = useState(false);
  const [shareMsg, setShareMsg] = useState("");
  const [manualUrl, setManualUrl] = useState("");

  const handleShare = async () => {
    setSharing(true);
    setShareMsg("");
    setManualUrl("");
    const fullUrl = new URL(policy.path, window.location.origin).href;

    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: policy.title, url: fullUrl });
        setShareMsg("Policy link shared.");
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullUrl);
        setShareMsg("Policy link copied.");
        return;
      }
      setManualUrl(fullUrl);
      setShareMsg("Copy this link to share the policy.");
    } catch {
      setManualUrl(fullUrl);
      setShareMsg("Copy this link to share the policy.");
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="store-policy-page">
      <PageHero
        eyebrow="Farminix policies"
        title={policy.title}
        description={policy.description}
      />

      <div className="store-container store-policy-layout">
        <aside className="store-policy-sidebar">
          <nav aria-label="Policies">
            <p>Our policies</p>
            {LEGAL_POLICIES.map((item) => {
              const Icon = POLICY_ICONS[item.id];
              return (
                <Link
                  key={item.id}
                  href={item.path}
                  aria-current={item.id === policy.id ? "page" : undefined}
                >
                  <Icon size={17} />
                  <span>{item.title}</span>
                  <ArrowUpRight size={14} />
                </Link>
              );
            })}
          </nav>

          <div className="store-policy-share">
            <button type="button" disabled={sharing} onClick={handleShare}>
              <Share2 size={16} />
              {sharing ? "Sharing…" : "Share this policy"}
            </button>
            {shareMsg && <p role="status">{shareMsg}</p>}
            {manualUrl && (
              <input
                aria-label="Policy link to copy"
                readOnly
                value={manualUrl}
                onFocus={(e) => e.target.select()}
              />
            )}
          </div>
        </aside>

        <article className="store-policy-content" aria-label={policy.title}>
          {policy.sections.map((section, idx) => (
            <section
              key={section.title}
              aria-labelledby={`policy-${policy.id}-${idx}`}
            >
              <h2 id={`policy-${policy.id}-${idx}`}>
                <span aria-hidden="true">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                {section.title}
              </h2>
              <p>{section.text}</p>
            </section>
          ))}

          <div className="store-policy-help">
            <div>
              <h2>Need assistance with an order or policy?</h2>
              <p>Reach out to Farminix Customer Support anytime.</p>
            </div>
            <button
              type="button"
              className="store-button"
              onClick={() => setIsSupportOpen(true)}
            >
              Customer Support
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
