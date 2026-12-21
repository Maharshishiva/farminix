"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { WHATSAPP_URL } from "@/lib/farminix/data";
import { WhatsAppIcon } from "./FarminixIcons";

export function WhatsAppFab() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const lastYRef = useRef(0);
  const idleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 699px)");
    lastYRef.current = window.scrollY;

    const isOverFooter = () => {
      const newsEl = document.querySelector(".zs-ft__news");
      if (!newsEl) return false;
      const rect = newsEl.getBoundingClientRect();
      return rect.top < (window.innerHeight || 0) && rect.bottom > 0;
    };

    const handleScroll = () => {
      if (!mq.matches) {
        setHidden(false);
        return;
      }
      if (isOverFooter()) {
        setHidden(true);
        return;
      }
      const y = window.scrollY;
      const delta = y - lastYRef.current;
      lastYRef.current = y;
      if (delta > 6 && y > 120) {
        setHidden(true);
      } else if (delta < -6 || y <= 120) {
        setHidden(false);
      }
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        if (!isOverFooter()) setHidden(false);
      }, 800);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    mq.addEventListener("change", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      mq.removeEventListener("change", handleScroll);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [pathname]);

  if (!WHATSAPP_URL) return null;

  const hasBottomActionBar =
    pathname.startsWith("/product/") || pathname.startsWith("/checkout");

  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Farminix on WhatsApp"
      title="Chat on WhatsApp"
      className={`fixed right-2.5 sm:right-5 z-50 w-10 h-10 sm:w-13 sm:h-13 rounded-full bg-[#1e8a4c] hover:bg-[#17703d] text-white border-2 border-[#141210] shadow-[3px_4px_0_#141210] flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5 ${
        hasBottomActionBar ? "bottom-20 lg:bottom-5" : "bottom-3 sm:bottom-5"
      } ${hidden ? "opacity-0 pointer-events-none translate-y-4" : "opacity-95 sm:opacity-100"}`}
    >
      <WhatsAppIcon className="w-4.5 h-4.5 sm:w-6 sm:h-6" />
    </a>
  );
}
