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
      className="fixed bottom-6 right-5 sm:right-6 z-40 w-14 h-14 sm:w-[60px] sm:h-[60px] flex items-center justify-center drop-shadow-xl hover:drop-shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer"
    >
      <WhatsAppIcon className="w-full h-full" />
    </a>
  );
}
