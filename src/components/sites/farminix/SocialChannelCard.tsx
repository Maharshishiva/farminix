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
        {directVideo ? (
          <video
            className="w-full h-full object-cover"
            src={safeHref}
            controls
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
        ) : (
          <iframe
            className="absolute inset-0 h-full w-full border-0 bg-white"
            src={embedUrl}
            title={`Farminix on ${channel.name}`}
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
          />
        )}
      </div>
    </article>
  );
}
