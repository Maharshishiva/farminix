"use client";

import { usePathname } from "next/navigation";
import { WHATSAPP_URL } from "@/lib/farminix/data";
import { WhatsAppIcon } from "./FarminixIcons";

export function WhatsAppFab() {
  const pathname = usePathname();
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
      className={`fixed right-3.5 sm:right-5 z-50 w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-[#1e8a4c] hover:bg-[#17703d] text-white border-2 border-[#141210] shadow-[3px_4px_0_#141210] flex items-center justify-center transition-transform hover:-translate-y-0.5 active:translate-y-0.5 ${
        hasBottomActionBar ? "bottom-20 lg:bottom-5" : "bottom-4 sm:bottom-5"
      }`}
    >
      <WhatsAppIcon className="w-5 h-5 sm:w-6 sm:h-6" />
    </a>
  );
}
