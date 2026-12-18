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
    badgeBg: "#E4405F",
    badgeText: "#ffffff",
    placeholder: "https://www.instagram.com/reel/... or /p/...",
    helperText: "Supports Instagram Reels, Posts, or Profile URLs.",
    getEmbed: getInstagramEmbedUrl,
  },
  {
    key: "twitter",
    orderLabel: "03",
    name: "Twitter / X",
    handle: "X Live Post",
    badgeBg: "#111111",
    badgeText: "#FFD426",
    placeholder: "https://x.com/handle/status/1234567890",
    helperText: "Paste a live X / Twitter post (/status/...) URL to embed.",
    getEmbed: getTwitterEmbedUrl,
  },
  {
    key: "youtube",
    orderLabel: "04",
    name: "YouTube",
    handle: "YouTube Live",
    badgeBg: "#FF0000",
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
    <article
      className={`relative z-0 isolate overflow-hidden rounded-2xl border-[1.5px] border-[#111111] bg-white shadow-[3px_3px_0_#111111] flex flex-col ${className}`}
    >
      <div
        className="px-3.5 py-2.5 border-b-[1.5px] border-[#111111] flex items-center gap-2"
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
            className="w-4 h-4 shrink-0"
            aria-hidden="true"
          >
            {platformIcon.renderPath()}
          </svg>
        )}
        <span className="zoff-font-mono text-[11px] font-bold uppercase tracking-wider truncate">
          {channel.orderLabel} · {channel.name}
        </span>
      </div>

      <div className="aspect-[4/5] overflow-hidden bg-[#111111] relative isolate z-0 [contain:layout_paint]">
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
            loading="eager"
          />
        )}
      </div>

      <div className="p-3.5 bg-white border-t-[1.5px] border-[#111111]/15 flex items-center justify-between gap-2 mt-auto">
        <div className="min-w-0">
          <h3 className="font-bold text-[#111111] text-sm truncate">
            {channel.handle}
          </h3>
        </div>
        {safeHref && (
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="zoff-font-mono text-[10px] font-bold uppercase text-[#4f1891] hover:underline shrink-0 inline-flex items-center gap-1"
          >
            <span>Open</span>
            <span aria-hidden="true">→</span>
          </a>
        )}
      </div>
    </article>
  );
}
