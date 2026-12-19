"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import type { SocialFeedUrls, SocialPlatformKey } from "@/types/farminix";
import { SOCIAL_PLATFORM_ICONS } from "./FarminixIcons";
import { PageHero } from "./PageHero";
import {
  SOCIAL_CHANNELS,
  SocialChannelCard,
  resolveChannelEmbed,
} from "./SocialChannelCard";
import { useStore } from "./StoreContext";

export function AdminView() {
  const { socialUrls, updateSocialUrl, resetSocialUrls } = useStore();
  const [draftEdits, setDraftEdits] = useState<Partial<SocialFeedUrls> | null>(
    null
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const draftUrls: SocialFeedUrls = {
    ...socialUrls,
    ...(draftEdits ?? {}),
  };

  const updateDraftField = (key: SocialPlatformKey, value: string) => {
    setDraftEdits((prev) => ({ ...(prev ?? {}), [key]: value }));
    setSavedNotice(false);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    (Object.keys(draftUrls) as SocialPlatformKey[]).forEach((key) => {
      updateSocialUrl(key, draftUrls[key] || "");
    });
    setDraftEdits(null);
    setSavedNotice(true);
  };

  const handleClearOne = (key: SocialPlatformKey) => {
    updateSocialUrl(key, "");
    setDraftEdits((prev) => {
      if (!prev) return null;
      const next = { ...prev };
      delete next[key];
      return Object.keys(next).length > 0 ? next : null;
    });
    setSavedNotice(true);
  };

  const handleResetAll = () => {
    resetSocialUrls();
    setDraftEdits(null);
    setSavedNotice(true);
  };

  const liveChannels = SOCIAL_CHANNELS.filter((channel) =>
    resolveChannelEmbed(channel, socialUrls[channel.key] || "").isRenderable
  );

  return (
    <div className="bg-[#fbf7ee] min-h-[75vh]">
      <PageHero
        eyebrow="Farminix Admin"
        title="Social Feeds Manager"
        description="Configure which live posts appear on the public Farminix homepage and footer across Facebook, Instagram, Twitter / X, and YouTube. Channels left blank stay hidden from visitors."
      >
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link href="/" className="store-text-link">
            <ArrowLeft size={14} />
            <span>Back to homepage</span>
          </Link>
          <Link href="/#farminix-social-feeds" className="zoff-btn-yellow">
            <span>View live section</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </PageHero>

      <div className="store-container store-section space-y-12">
        <form
          onSubmit={handleSave}
          className="rounded-3xl border border-[#e4dcc9] bg-white p-6 sm:p-8 shadow-[0_16px_36px_-26px_rgba(20,18,16,0.24)] space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#141210]/12 pb-5">
            <div>
              <span className="zoff-font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#4f1891]">
                4 Ordered Layers · Admin Only
              </span>
              <h2 className="zoff-font-display text-2xl sm:text-3xl font-extrabold text-[#141210] mt-1">
                Set Live Post URLs
              </h2>
              <p className="text-xs sm:text-sm text-[#4a4640] mt-1">
                Add or update any public post, reel, tweet, or video link below
                to publish it side-by-side on the storefront.
              </p>
            </div>

            <button
              type="button"
              onClick={handleResetAll}
              className="zoff-btn-outline h-10 px-4 text-xs self-start sm:self-auto cursor-pointer"
            >
              <RotateCcw size={14} />
              <span>Reset defaults</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SOCIAL_CHANNELS.map((channel) => {
              const rawDraft = draftUrls[channel.key] || "";
              const trimmedDraft = rawDraft.trim();
              const resolvedDraft = resolveChannelEmbed(channel, rawDraft);
              const platformIcon = SOCIAL_PLATFORM_ICONS.find(
                (p) => p.key === channel.key
              );

              const statusLabel = !trimmedDraft
                ? "Hidden (no URL set)"
                : resolvedDraft.isRenderable
                  ? "Ready to display live"
                  : "Unsupported link format";

              const statusClass = !trimmedDraft
                ? "bg-[#f5efe4] text-[#4a4640] border-[#141210]/20"
                : resolvedDraft.isRenderable
                  ? "bg-[#dcfce7] text-[#14532d] border-[#1e8a4c]"
                  : "bg-[#fef08a] text-[#713f12] border-[#b45309]";

              return (
                <div
                  key={channel.key}
                  className="rounded-2xl border border-[#e4dcc9] bg-[#fbf7ee] p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-8 h-8 rounded-lg border border-[#141210] flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: channel.badgeBg,
                          color: channel.badgeText,
                        }}
                      >
                        {platformIcon && (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="w-4 h-4"
                            aria-hidden="true"
                          >
                            {platformIcon.renderPath()}
                          </svg>
                        )}
                      </span>
                      <div>
                        <span className="zoff-font-mono text-[10px] font-bold uppercase text-[#4f1891] block">
                          Layer {channel.orderLabel}
                        </span>
                        <strong className="zoff-font-display text-base font-extrabold text-[#141210]">
                          {channel.name}
                        </strong>
                      </div>
                    </div>

                    <span
                      className={`zoff-font-mono text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border ${statusClass}`}
                    >
                      {statusLabel}
                    </span>
                  </div>

                  <div>
                    <label
                      htmlFor={`admin-social-${channel.key}`}
                      className="block text-xs font-bold text-[#141210]"
                    >
                      Live {channel.name} URL
                    </label>
                    <div className="mt-1.5 flex items-center gap-2">
                      <input
                        id={`admin-social-${channel.key}`}
                        type="url"
                        value={rawDraft}
                        onChange={(e) =>
                          updateDraftField(channel.key, e.target.value)
                        }
                        placeholder={channel.placeholder}
                        className="flex-1 min-w-0 rounded-xl border border-[#e4dcc9] bg-white px-3 py-2.5 text-xs text-[#141210] placeholder:text-[#7c7166] outline-none"
                      />
                      {trimmedDraft && (
                        <button
                          type="button"
                          onClick={() => handleClearOne(channel.key)}
                          className="w-10 h-10 rounded-xl border border-[#e4dcc9] bg-white text-[#141210] hover:bg-[#ffe4e6] flex items-center justify-center shrink-0 cursor-pointer"
                          aria-label={`Clear ${channel.name} URL`}
                          title={`Clear ${channel.name} URL`}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                    <p className="mt-1.5 text-[11px] text-[#4a4640]">
                      {channel.helperText}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#141210]/12">
            <div className="min-h-[24px] flex items-center">
              {savedNotice && (
                <p
                  role="status"
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#1e8a4c]"
                >
                  <CheckCircle2 size={15} />
                  <span>
                    Saved! Public homepage social section and footer links are
                    updated.
                  </span>
                </p>
              )}
            </div>

            <button
              type="submit"
              className="store-button h-11 px-6 text-sm cursor-pointer self-start sm:self-auto"
            >
              <Save size={16} />
              <span>Save Live Feeds</span>
            </button>
          </div>
        </form>

        <section aria-labelledby="admin-live-preview-title" className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="store-eyebrow mb-2">PUBLIC STOREFRONT PREVIEW</span>
              <h2
                id="admin-live-preview-title"
                className="zoff-heading-warm text-2xl sm:text-4xl"
              >
                Currently Published ({liveChannels.length}/4)
              </h2>
            </div>
            <Link href="/#farminix-social-feeds" className="store-text-link">
              <span>Open on Homepage</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>

          {liveChannels.length > 0 ? (
            <div className="flex flex-wrap justify-center gap-5 items-stretch">
              {liveChannels.map((channel) => {
                const url = socialUrls[channel.key] || "";
                return (
                  <SocialChannelCard
                    key={`${channel.key}-${url}`}
                    channel={channel}
                    url={url}
                    className="w-full sm:w-[calc(50%-10px)] lg:w-[calc(25%-15px)]"
                  />
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border-[1.5px] border-dashed border-[#141210]/35 bg-white p-8 text-center text-sm text-[#4a4640]">
              No social feed URLs are currently published. Add a URL above and
              click Save Live Feeds to display it on the website.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
