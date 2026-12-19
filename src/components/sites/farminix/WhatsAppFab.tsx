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
      title="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-50 w-13 h-13 rounded-full bg-[#1e8a4c] hover:bg-[#17703d] text-white border-2 border-[#141210] shadow-[3px_4px_0_#141210] flex items-center justify-center transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
    >
      <WhatsAppIcon className="w-6 h-6" />
    </a>
  );
}
