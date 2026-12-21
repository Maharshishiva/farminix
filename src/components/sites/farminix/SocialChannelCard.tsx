"use client";

import { useState } from "react";
import type { SocialPlatformKey } from "@/types/farminix";
import {
  getFacebookEmbedUrl,
  getInstagramEmbedUrl,
  getTwitterEmbedUrl,
  getYouTubeEmbedUrl,
  isDirectVideoUrl,
  normalizeSafeSocialHref,
} from "@/lib/farminix/utils";
import { SOCIAL_PLATFORM_ICONS } from "./FarminixIcons";

export interface SocialChannelMeta {
  key: SocialPlatformKey;
  orderLabel: string;
  name: string;
  handle: string;
  badgeBg: string;
  badgeText: string;
  placeholder: string;
  helperText: string;
  getEmbed: (url: string) => string;
}

export const SOCIAL_CHANNELS: SocialChannelMeta[] = [
  {
    key: "facebook",
    orderLabel: "01",
    name: "Facebook",
    handle: "Farminix Official",
    badgeBg: "#1877F2",
    badgeText: "#ffffff",
    placeholder: "https://www.facebook.com/.../posts/... or page URL",
    helperText: "Supports Facebook Page, Post, Photo, Video, or Reel URLs.",
    getEmbed: getFacebookEmbedUrl,
  },
  {
    key: "instagram",
    orderLabel: "02",
    name: "Instagram",
    handle: "@farminix.in",
    badgeBg: "#4f1891",
    badgeText: "#fff9dc",
    placeholder: "https://www.instagram.com/reel/... or /p/...",
    helperText: "Supports Instagram Reels, Posts, or Profile URLs.",
    getEmbed: getInstagramEmbedUrl,
  },
  {
    key: "twitter",
    orderLabel: "03",
    name: "Twitter / X",
    handle: "X Live Post",
    badgeBg: "#141210",
    badgeText: "#ffdf23",
    placeholder: "https://x.com/handle/status/1234567890",
    helperText: "Paste a live X / Twitter post (/status/...) URL to embed.",
    getEmbed: getTwitterEmbedUrl,
  },
  {
    key: "youtube",
    orderLabel: "04",
    name: "YouTube",
    handle: "YouTube Live",
    badgeBg: "#c0261a",
    badgeText: "#ffffff",
    placeholder: "https://www.youtube.com/watch?v=... or /shorts/...",
    helperText: "Supports YouTube watch, Shorts, Live, or playlist URLs.",
    getEmbed: getYouTubeEmbedUrl,
  },
];

export function resolveChannelEmbed(channel: SocialChannelMeta, rawUrl: string) {
  const safeHref = normalizeSafeSocialHref(rawUrl);
  const directVideo = Boolean(safeHref) && isDirectVideoUrl(rawUrl);
  const embedUrl = directVideo ? "" : channel.getEmbed(rawUrl);
  const isRenderable = Boolean(directVideo ? safeHref : embedUrl);
  return { safeHref, directVideo, embedUrl, isRenderable };
}

export function SocialChannelCard({
  channel,
  url,
  className = "",
}: {
  channel: SocialChannelMeta;
  url: string;
  className?: string;
}) {
  const { safeHref, directVideo, embedUrl } = resolveChannelEmbed(channel, url);
  const [loadEmbed, setLoadEmbed] = useState(
    channel.key !== "facebook" && channel.key !== "instagram"
  );
  const platformIcon = SOCIAL_PLATFORM_ICONS.find(
    (p) => p.key === channel.key
  );

  return (
    <article className={`zh-insta__tile ${className}`}>
      <div className="px-4 py-3 border-b border-[#e4dcc9] flex items-center justify-between gap-2 bg-[#fbf7ee]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: channel.badgeBg, color: channel.badgeText }}
          >
            {platformIcon && (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-3.5 h-3.5"
                aria-hidden="true"
              >
                {platformIcon.renderPath()}
              </svg>
            )}
          </span>
          <div className="min-w-0">
            <span className="zoff-font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#4a4640] block leading-none">
              {channel.name}
            </span>
            <h3 className="text-[13.5px] font-semibold text-[#141210] truncate mt-0.5 leading-tight">
              {channel.handle}
            </h3>
          </div>
        </div>

        {safeHref && (
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="zoff-font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#4f1891] hover:underline underline-offset-4 shrink-0"
          >
            Open →
          </a>
        )}
      </div>

      <div className="aspect-[4/5] overflow-hidden bg-[#ede4d2] relative isolate z-0">
        {/* Branded visual fallback behind cross-origin embeds (visible while loading or if blocked) */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center z-0"
          style={{
            background:
              channel.key === "instagram"
                ? "radial-gradient(circle at 20% 20%, #ffdf23 0%, transparent 45%), linear-gradient(155deg, #4f1891 0%, #240c42 100%)"
                : channel.key === "facebook"
                  ? "radial-gradient(circle at 80% 15%, #53c4f3 0%, transparent 45%), linear-gradient(155deg, #1877F2 0%, #0d2340 100%)"
                  : "linear-gradient(155deg, #240c42 0%, #141210 100%)",
          }}
        >
          <span
            className="w-14 h-14 rounded-2xl border-2 border-[#fff9dc]/40 flex items-center justify-center shadow-lg"
            style={{ backgroundColor: channel.badgeBg, color: channel.badgeText }}
          >
            {platformIcon && (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-7 h-7"
                aria-hidden="true"
              >
                {platformIcon.renderPath()}
              </svg>
            )}
          </span>
          <p className="zoff-font-display text-2xl text-[#fff9dc] leading-tight">
            {channel.handle}
          </p>
          <p className="text-xs text-[#fff9dc]/80 max-w-[22ch] leading-relaxed">
            Follow our Guntur harvest stories, recipes, and kitchen reels on{" "}
            {channel.name}.
          </p>
          {safeHref && (
            <div className="flex flex-col items-center gap-2 mt-1">
              {!directVideo && !loadEmbed && embedUrl && (
                <button
                  type="button"
                  onClick={() => setLoadEmbed(true)}
                  className="zh-btn--paper min-h-[40px] px-5 text-xs cursor-pointer"
                >
                  Load live {channel.name} feed
                </button>
              )}
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  !directVideo && !loadEmbed && embedUrl
                    ? "text-[11px] font-semibold text-[#fff9dc] underline underline-offset-4 hover:text-[#ffdf23]"
                    : "zh-btn--paper min-h-[40px] px-5 text-xs"
                }
              >
                Visit {channel.name} →
              </a>
            </div>
          )}
        </div>

        {directVideo ? (
          <video
            className="relative z-10 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            src={safeHref}
            controls
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
        ) : loadEmbed && embedUrl ? (
          <iframe
            className="absolute inset-0 z-10 h-full w-full border-0 bg-transparent"
            src={embedUrl}
            title={`Farminix on ${channel.name}`}
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
          />
        ) : null}
      </div>
    </article>
  );
}
