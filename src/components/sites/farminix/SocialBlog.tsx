"use client";

import Link from "next/link";
import { ArrowRight, Camera } from "lucide-react";
import { FOOTER_CONFIG, SOCIAL_BLOG_CONFIG } from "@/lib/farminix/data";
import {
  SOCIAL_CHANNELS,
  SocialChannelCard,
  resolveChannelEmbed,
} from "./SocialChannelCard";
import { useStore } from "./StoreContext";

/* Bottom Social Media Posts section matching Zoff's .zh-insta (#on-the-gram) band */
export function SocialBlog() {
  const { socialUrls } = useStore();

  if (!SOCIAL_BLOG_CONFIG.enabled) return null;

  const activeChannels = SOCIAL_CHANNELS.filter((channel) => {
    const rawUrl = socialUrls[channel.key] || "";
    return resolveChannelEmbed(channel, rawUrl).isRenderable;
  });

  if (activeChannels.length === 0) return null;

  const primaryFollowUrl =
    socialUrls.instagram || FOOTER_CONFIG.socialDefaults.instagram;

  return (
    <section
      id="farminix-social-feeds"
      className="zh-insta w-full"
      aria-labelledby="farminix-social-blog-title"
    >
      <div className="store-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <p className="zh-eyebrow mb-3">
              <Camera size={18} className="text-[#4f1891]" />
              <span>On the gram · Live social posts</span>
            </p>
            <h2 id="farminix-social-blog-title" className="zh-retro">
              From Farminix on <em>Social.</em>
            </h2>
            <p className="mt-2.5 text-[17px] text-[#3d3833] leading-[1.5]">
              {SOCIAL_BLOG_CONFIG.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 self-start md:self-auto">
            {primaryFollowUrl && (
              <a
                href={primaryFollowUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="zh-btn"
              >
                <Camera size={18} />
                <span>Follow Farminix</span>
                <ArrowRight size={17} />
              </a>
            )}
            <Link href="/admin" className="zh-textlink">
              <span>Manage posts</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Clean responsive Zoff Instagram grid showing active live posts */}
        <div
          className={`mt-9 grid gap-5 ${
            activeChannels.length === 1
              ? "grid-cols-1 max-w-[380px] mx-auto"
              : activeChannels.length === 2
                ? "grid-cols-1 sm:grid-cols-2 max-w-[760px] mx-auto"
                : activeChannels.length === 3
                  ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                  : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
          }`}
        >
          {activeChannels.map((channel) => {
            const channelUrl = socialUrls[channel.key] || "";
            return (
              <SocialChannelCard
                key={`${channel.key}-${channelUrl}`}
                channel={channel}
                url={channelUrl}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
