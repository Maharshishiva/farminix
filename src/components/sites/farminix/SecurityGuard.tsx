"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(
    target.closest("input, textarea, select, [contenteditable='true']")
  );
}

export function SecurityGuard() {
  const [noticeUrl, setNoticeUrl] = useState<string | null>(null);

  useEffect(() => {
    const siteUrl = window.location.origin;

    // Single-line branded console link shown if anyone opens DevTools manually
    try {
      console.clear();
      console.log(
        `%cFarminix — Visit the official site: ${siteUrl}`,
        "font-size:13px;font-weight:700;color:#4f1891;background:#ffdf23;padding:6px 10px;border-radius:6px;"
      );
    } catch {
      // Ignore restricted console environments
    }

    const showNotice = () => {
      setNoticeUrl(siteUrl);
    };

    const onContextMenu = (e: MouseEvent) => {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
      showNotice();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;
      const blocked =
        key === "f12" ||
        (ctrlOrMeta && e.shiftKey && ["i", "j", "c"].includes(key)) ||
        (e.metaKey && e.altKey && ["i", "j", "c", "u"].includes(key)) ||
        (ctrlOrMeta && !e.shiftKey && key === "u") ||
        (ctrlOrMeta && !e.shiftKey && key === "s" && !isEditableTarget(e.target));

      if (blocked) {
        e.preventDefault();
        e.stopPropagation();
        showNotice();
      }
    };

    // Detect obvious desktop docked DevTools window gap without blocking mobile keyboards/zoom
    let detectTimer = 0;
    const checkDevTools = () => {
      if (window.innerWidth < 1024) return;
      if (!window.matchMedia("(pointer: fine)").matches) return;
      const widthGap = window.outerWidth - window.innerWidth;
      const heightGap = window.outerHeight - window.innerHeight;
      if (widthGap > 240 || heightGap > 280) {
        showNotice();
      }
    };

    detectTimer = window.setInterval(checkDevTools, 2500);
    document.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("keydown", onKeyDown, true);

    return () => {
      window.clearInterval(detectTimer);
      document.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);

  if (!noticeUrl) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[150] max-w-[calc(100vw-24px)] flex items-center gap-3 rounded-full border-2 border-[#141210] bg-[#4f1891] px-4 py-2 text-xs font-semibold text-[#fff9dc] shadow-[4px_5px_0_#141210] whitespace-nowrap"
    >
      <span className="truncate">
        Protected by Farminix —{" "}
        <a
          href={noticeUrl}
          className="text-[#ffdf23] underline underline-offset-2 hover:text-white"
        >
          {noticeUrl}
        </a>
      </span>
      <button
        type="button"
        onClick={() => setNoticeUrl(null)}
        aria-label="Close notice"
        className="shrink-0 rounded-full p-0.5 text-[#fff9dc]/80 hover:bg-white/15 hover:text-white cursor-pointer"
      >
        <X size={14} />
      </button>
    </div>
  );
}
