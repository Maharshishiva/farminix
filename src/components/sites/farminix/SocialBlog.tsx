"use client";

import { Camera } from "lucide-react";
import { SOCIAL_BLOG_CONFIG } from "@/lib/farminix/data";
import {
  SOCIAL_CHANNELS,
  SocialChannelCard,
  resolveChannelEmbed,
} from "./SocialChannelCard";
import { useStore } from "./StoreContext";

export function SocialBlog() {
  const { socialUrls } = useStore();

  if (!SOCIAL_BLOG_CONFIG.enabled) return null;

  const activeChannels = SOCIAL_CHANNELS.filter((channel) => {
    const rawUrl = socialUrls[channel.key] || "";
    return resolveChannelEmbed(channel, rawUrl).isRenderable;
  });

  if (activeChannels.length === 0) return null;

  return (
    <section
      id="farminix-social-feeds"
      className="store-social-section w-full"
      aria-labelledby="farminix-social-blog-title"
    >
      <div className="store-container">
        <div className="mb-8">
          <span className="store-eyebrow mb-3">
            <Camera size={13} /> FARMINIX LIVE SOCIAL FEEDS
          </span>
          <h2
            id="farminix-social-blog-title"
            className="zoff-heading-warm text-3xl sm:text-5xl"
          >
            From Farminix across Social
          </h2>
          <p className="text-sm sm:text-base text-[#5a4f45] font-medium mt-2.5">
            {SOCIAL_BLOG_CONFIG.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-5 items-stretch">
          {activeChannels.map((channel) => {
            const channelUrl = socialUrls[channel.key] || "";
            return (
              <SocialChannelCard
                key={`${channel.key}-${channelUrl}`}
                channel={channel}
                url={channelUrl}
                className="w-full sm:w-[calc(50%-10px)] lg:w-[calc(25%-15px)]"
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
