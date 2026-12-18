"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FooterLink } from "@/types/farminix";
import { FOOTER_CONFIG, WHATSAPP_URL } from "@/lib/farminix/data";
import {
  getInstagramEmbedUrl,
  normalizeSafeSocialHref,
} from "@/lib/farminix/utils";
import { SOCIAL_PLATFORM_ICONS, WhatsAppIcon } from "./FarminixIcons";
import { useStore } from "./StoreContext";

export function SiteFooter() {
  const router = useRouter();
  const { setIsCartOpen, setIsSupportOpen, socialUrls } = useStore();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleFooterAction = (item: FooterLink) => {
    if (item.actionType === "cart") {
      setIsCartOpen(true);
      return;
    }
    if (item.actionType === "support") {
      setIsSupportOpen(true);
      return;
    }
    if (item.actionType === "whatsapp") {
      window.open(WHATSAPP_URL, "_blank", "noopener,noreferrer");
      return;
    }
    const url = item.url.trim();
    if (url.startsWith("/")) {
      router.push(url);
      return;
    }
    if (url && url !== "#") {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  const activeSocials = SOCIAL_PLATFORM_ICONS.flatMap((platform) => {
    const savedUrl = socialUrls[platform.key];
    const fallbackUrl =
      FOOTER_CONFIG.socialDefaults[
        platform.key as keyof typeof FOOTER_CONFIG.socialDefaults
      ];
    const candidate =
      platform.key === "instagram"
        ? normalizeSafeSocialHref(savedUrl) ||
          (getInstagramEmbedUrl(savedUrl) ? savedUrl : fallbackUrl)
        : normalizeSafeSocialHref(savedUrl || fallbackUrl || "");
    if (!candidate) return [];
    return [{ ...platform, href: candidate }];
  });

  return (
    <footer className="store-footer w-full select-none">
      <div className="store-container py-12 sm:py-16">
        <div className="pb-10 mb-10 border-b border-white/15 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-xl">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="mb-5 inline-flex items-center bg-[#faf5eb] px-3.5 py-2 rounded-xl border-[1.5px] border-white/20 cursor-pointer"
              aria-label="Farminix home"
            >
              <img
                src={FOOTER_CONFIG.logoUrl}
                alt="Farminix Logo"
                className="h-9 w-auto object-contain"
              />
            </button>

            <h2 className="zoff-heading-cream text-4xl sm:text-6xl block">
              Real grains.{" "}
              <span className="text-[#ffd426]">Nothing else.</span>
            </h2>
            <p className="mt-4 text-sm text-[#faf5eb]/75 leading-relaxed max-w-md">
              {FOOTER_CONFIG.bioText}
            </p>
          </div>

          <div className="w-full max-w-md">
            <p className="zoff-font-mono text-xs font-bold tracking-[0.14em] uppercase text-[#ffd426] mb-2">
              The Farminix Harvest Note
            </p>
            <p className="text-xs text-[#faf5eb]/75 mb-4">
              Seasonal harvest updates, kitchen stories, and direct-from-mill
              savings.
            </p>
            {subscribed ? (
              <div
                role="status"
                className="rounded-xl border-[1.5px] border-[#ffd426] bg-white/10 px-4 py-3 text-xs font-semibold text-[#ffd426]"
              >
                You&apos;re on the list — watch out for fresh updates from our
                Guntur mill.
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <label className="sr-only" htmlFor="footer-updates-email">
                  Email address for updates
                </label>
                <input
                  id="footer-updates-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="flex-1 h-11 rounded-xl bg-white text-[#111111] px-4 text-sm font-medium border-[1.5px] border-[#111111] placeholder:text-slate-400 outline-none"
                />
                <button type="submit" className="zoff-btn-yellow shrink-0 h-11">
                  Sign me up
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 lg:gap-12">
          <div className="col-span-2 sm:col-span-2 space-y-4">
            <p className="zoff-font-mono text-[11px] font-bold tracking-[0.14em] uppercase text-[#ffd426]">
              Connect with Farminix
            </p>
            <nav
              className="flex flex-wrap items-center gap-3"
              aria-label="Farminix social media"
            >
              {activeSocials.map((item) => (
                <a
                  key={item.key}
                  data-platform={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  title={`Farminix on ${item.label}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 hover:bg-[#ffd426] hover:text-[#1a0d2e] hover:border-[#ffd426] px-4 py-2 text-xs font-bold transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4"
                    aria-hidden="true"
                  >
                    {item.renderPath()}
                  </svg>
                  <span>{item.label}</span>
                </a>
              ))}
              {WHATSAPP_URL && (
                <a
                  data-platform="whatsapp"
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  title="Chat with Farminix on WhatsApp"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 hover:bg-[#ffd426] hover:text-[#1a0d2e] hover:border-[#ffd426] px-4 py-2 text-xs font-bold transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>
              )}
            </nav>
          </div>

          <div>
            <h3 className="zoff-font-mono text-xs font-bold text-[#ffd426] uppercase tracking-[0.14em] mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-[#faf5eb]/85 font-medium">
              {FOOTER_CONFIG.companyLinks.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => handleFooterAction(link)}
                    className="hover:text-[#ffd426] transition-colors cursor-pointer text-left block"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="zoff-font-mono text-xs font-bold text-[#ffd426] uppercase tracking-[0.14em] mb-4">
              Help
            </h3>
            <ul className="space-y-2.5 text-sm text-[#faf5eb]/85 font-medium">
              {FOOTER_CONFIG.helpLinks.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => handleFooterAction(link)}
                    className="hover:text-[#ffd426] transition-colors cursor-pointer text-left block"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="store-footer-bottom">
          <p>{FOOTER_CONFIG.copyrightText}</p>
          <nav aria-label="Legal information">
            {FOOTER_CONFIG.legalLinks.map((link) => (
              <Link key={link.id} href={link.url}>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
