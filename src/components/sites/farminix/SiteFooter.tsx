"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FooterLink } from "@/types/farminix";
import { customerApi } from "@/lib/farminix/customerApi";
import { FOOTER_CONFIG } from "@/lib/farminix/data";
import {
  buildWhatsappUrl,
  getInstagramEmbedUrl,
  normalizeSafeSocialHref,
} from "@/lib/farminix/utils";
import { SOCIAL_PLATFORM_ICONS, WhatsAppIcon } from "./FarminixIcons";
import { useInView } from "@/hooks/useInView";
import { useStore } from "./StoreContext";

export function SiteFooter() {
  const router = useRouter();
  const [footerRef, isInView] = useInView<HTMLElement>({ threshold: 0.12 });
  const { allCategories, siteConfig, setIsCartOpen, setIsSupportOpen, socialUrls } = useStore();
  const whatsappUrl = buildWhatsappUrl(
    siteConfig.footer.whatsappNumber,
    siteConfig.footer.whatsappMessage
  );
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [subscribing, setSubscribing] = useState(false);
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
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      return;
    }
    const url = item.url.trim();
    if (url.startsWith("/")) {
      router.push(url);
      return;
    }
    const safeUrl = normalizeSafeSocialHref(url);
    if (safeUrl) {
      window.open(safeUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setEmailError("Enter your email address.");
      setShakeKey((k) => k + 1);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setEmailError("Enter a valid email address.");
      setShakeKey((k) => k + 1);
      return;
    }
    setEmailError("");
    setSubscribing(true);
    try {
      await customerApi("/api/newsletter", {
        method: "POST",
        body: JSON.stringify({
          contact: trimmed,
          channel: "email",
          source: "footer",
        }),
      });
      setSubscribed(true);
      setEmail("");
    } catch (err) {
      setEmailError(
        err instanceof Error
          ? err.message
          : "Unable to subscribe right now. Please try again."
      );
      setShakeKey((k) => k + 1);
    } finally {
      setSubscribing(false);
    }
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

  const shopLinks = [
    { label: "All products", url: "/products" },
    ...allCategories
      .filter((c) => c.enabled)
      .map((c) => ({
        label: c.name,
        url: `/products?category=${encodeURIComponent(c.name)}`,
      })),
  ];

  const companyLinks = (
    siteConfig.footer.companyLinks.length > 0
      ? siteConfig.footer.companyLinks
      : FOOTER_CONFIG.companyLinks
  ).filter((l) => l.enabled !== false && l.url !== "/products");
  const companyLinkUrls = new Set(companyLinks.map((l) => l.url));
  const extraCompanyLinks = [
    { label: "Essentials", url: "/essentials" },
    { label: "Recipes", url: "/recipes" },
    { label: "The Blog", url: "/blog" },
    { label: "Careers", url: "/careers" },
    { label: "Admin Panel", url: "/admin" },
  ].filter((l) => !companyLinkUrls.has(l.url));
  const helpLinks = (
    siteConfig.footer.helpLinks.length > 0
      ? siteConfig.footer.helpLinks
      : FOOTER_CONFIG.helpLinks
  ).filter((l) => l.enabled !== false);

  return (
    <footer
      ref={footerRef}
      className={`zs-ft w-full zh-reveal-section${isInView ? " is-in" : ""}`}
    >
      <div className="zs-ft__wrap">
        <Link
          href="/"
          className="inline-flex items-center bg-[#fbf7ee] px-3.5 py-2 rounded-xl"
          aria-label="Farminix home"
        >
          <Image
            src={FOOTER_CONFIG.logoUrl}
            alt="Farminix Logo"
            width={1141}
            height={325}
            className="h-9 sm:h-10 w-auto object-contain"
          />
        </Link>

        <p className="zs-ft__big zh-reveal-item">
          Real grains.
          <br />
          Nothing else.
        </p>

        <div className="zs-ft__grid">
          {/* Newsletter Column (Exact Zoff "The Sunday masala note" -> "The harvest note") */}
          <div className="zs-ft__news">
            <h2 className="zs-ft__h">The harvest note</h2>
            <p className="text-[15px] text-[#d9d0c2] leading-relaxed max-w-[36ch]">
              {siteConfig.footer.bio}
            </p>

            {subscribed ? (
              <div
                role="status"
                className="mt-5 rounded-xl border border-[#ffdf23]/60 bg-white/10 px-4 py-3.5 text-sm font-medium text-[#ffdf23] max-w-md"
              >
                You&apos;re on the list — watch out for fresh updates from our
                Guntur mill.
              </div>
            ) : (
              <form
                key={shakeKey}
                onSubmit={handleSubscribe}
                noValidate
                className={`mt-5 max-w-md${emailError ? " is-shaking" : ""}`}
              >
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <label className="sr-only" htmlFor="zs-ft-email">
                    Email address
                  </label>
                  <input
                    id="zs-ft-email"
                    type="email"
                    value={email}
                    aria-invalid={Boolean(emailError) || undefined}
                    aria-describedby={emailError ? "zs-ft-email-err" : undefined}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError("");
                    }}
                    placeholder="you@email.com"
                    className={`w-full sm:w-auto sm:flex-1 min-w-0 shrink-0 sm:shrink h-[52px] min-h-[52px] rounded-xl bg-white text-[#141210] px-4 text-base border-2 outline-none placeholder:text-[#6b645c] transition-colors ${
                      emailError
                        ? "border-[#ffb199]"
                        : "border-white/20 focus:border-[#ffdf23]"
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={subscribing}
                    className="zh-btn shrink-0 h-[52px] px-6 disabled:opacity-60"
                  >
                    {subscribing ? "Saving…" : "Sign me up"}
                  </button>
                </div>
                {emailError && (
                  <p
                    id="zs-ft-email-err"
                    role="alert"
                    className="zf-err mt-2 text-xs font-medium text-[#ffb199]"
                  >
                    {emailError}
                  </p>
                )}
              </form>
            )}

            {/* Social Icons */}
            <nav
              className="flex flex-wrap items-center gap-2.5 mt-6"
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
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 hover:bg-[#ffdf23] hover:text-[#141210] hover:border-[#ffdf23] px-3.5 py-2 text-xs font-medium text-[#fbf7ee] transition-colors"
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
              {whatsappUrl && (
                <a
                  data-platform="whatsapp"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 hover:bg-[#ffdf23] hover:text-[#141210] hover:border-[#ffdf23] px-3.5 py-2 text-xs font-medium text-[#fbf7ee] transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>
              )}
            </nav>
          </div>

          {/* Shop Column */}
          <div>
            <h2 className="zs-ft__h">Shop</h2>
            <ul>
              {shopLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.url} className="zs-ft__link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Farminix Column */}
          <div>
            <h2 className="zs-ft__h">Farminix</h2>
            <ul>
              {companyLinks.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => handleFooterAction(link)}
                    className="zs-ft__link"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
              {extraCompanyLinks.map((link) => (
                <li key={link.url}>
                  <Link href={link.url} className="zs-ft__link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help Column */}
          <div>
            <h2 className="zs-ft__h">Help</h2>
            <ul>
              {helpLinks.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => handleFooterAction(link)}
                    className="zs-ft__link"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
              <li>
                <a
                  href={`tel:${siteConfig.manufacturerPage.contactPhone}`}
                  className="zs-ft__link"
                >
                  {siteConfig.manufacturerPage.contactPhone}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="zs-ft__base store-footer-bottom">
          <span>
            {siteConfig.footer.copyright}
          </span>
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
