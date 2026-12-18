"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FooterLink } from "@/types/farminix";
import { FOOTER_CONFIG, WHATSAPP_URL } from "@/lib/farminix/data";
import { SOCIAL_PLATFORM_ICONS, WhatsAppIcon } from "./FarminixIcons";
import { useStore } from "./StoreContext";

export function SiteFooter() {
  const router = useRouter();
  const { setIsCartOpen, setIsSupportOpen } = useStore();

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

  const activeSocials = SOCIAL_PLATFORM_ICONS.flatMap((platform) => {
    const raw =
      FOOTER_CONFIG.socialDefaults[
        platform.key as keyof typeof FOOTER_CONFIG.socialDefaults
      ];
    if (!raw) return [];
    return [{ ...platform, href: raw }];
  });

  return (
    <footer className="store-footer w-full select-none">
      <div className="store-container store-footer-body">
        <div className="flex flex-col md:flex-row items-start justify-between gap-10">
          <div className="store-footer-brand text-left max-w-md">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="store-footer-logo"
              aria-label="Farminix home"
            >
              <img src={FOOTER_CONFIG.logoUrl} alt="Farminix Logo" />
            </button>
            <p className="text-xs text-slate-400 font-normal max-w-sm mb-5 leading-relaxed">
              {FOOTER_CONFIG.bioText}
            </p>

            {(activeSocials.length > 0 || WHATSAPP_URL) && (
              <div className="store-footer-connect">
                <p className="store-footer-social-label">
                  Connect with Farminix
                </p>
                <nav
                  className="store-footer-socials"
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
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        {item.renderPath()}
                      </svg>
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
                    >
                      <WhatsAppIcon />
                    </a>
                  )}
                </nav>
              </div>
            )}
          </div>

          <div className="text-left min-w-[160px]">
            <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-300 font-medium">
              {FOOTER_CONFIG.companyLinks.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => handleFooterAction(link)}
                    className="hover:text-purple-300 transition-colors cursor-pointer text-left block"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-left min-w-[160px]">
            <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4">
              Help
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-300 font-medium">
              {FOOTER_CONFIG.helpLinks.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => handleFooterAction(link)}
                    className="hover:text-purple-300 transition-colors cursor-pointer text-left block"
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
