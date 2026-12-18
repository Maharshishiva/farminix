"use client";

import { WHATSAPP_URL } from "@/lib/farminix/data";
import { WhatsAppIcon } from "./FarminixIcons";

export function WhatsAppFab() {
  if (!WHATSAPP_URL) return null;

  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Farminix on WhatsApp"
      className="fixed bottom-5 right-4 sm:right-6 z-40 w-13 h-13 sm:w-14 sm:h-14 rounded-full border-2 border-[#111111] shadow-[3px_3px_0_#111111] flex items-center justify-center transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer bg-[#25D366]"
    >
      <WhatsAppIcon className="w-8 h-8" />
    </a>
  );
}
