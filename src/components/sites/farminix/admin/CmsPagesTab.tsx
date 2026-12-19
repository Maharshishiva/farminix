"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import { SOCIAL_FEED_DEFAULTS } from "@/lib/farminix/data";
import {
  buildDefaultSiteConfig,
  type SiteConfigState,
} from "@/lib/farminix/siteConfigTypes";
import { FallbackImage } from "../FallbackImage";
import type { SocialPlatformKey } from "@/types/farminix";
import {
  SOCIAL_CHANNELS,
  SocialChannelCard,
  resolveChannelEmbed,
} from "../SocialChannelCard";

interface CmsCommonProps {
  config: SiteConfigState;
  isSaving: boolean;
  onConfigChange: (patch: Partial<SiteConfigState>) => void;
  onPublish: () => Promise<void>;
}

export function SocialFeedsEditor({
  config,
  isSaving,
  onConfigChange,
  onPublish,
}: CmsCommonProps) {
  const urls = config.socialUrls;
  const liveChannels = SOCIAL_CHANNELS.filter(
    (ch) => resolveChannelEmbed(ch, urls[ch.key] || "").isRenderable
  );

  const setUrl = (key: SocialPlatformKey, val: string) => {
    onConfigChange({ socialUrls: { ...urls, [key]: val } });
  };

  return (
    <div className="space-y-5 mt-6">
      <section className="admin-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="admin-eyebrow">
              <span /> LIVE SOCIAL &amp; VIDEO EMBEDS
            </p>
            <h1 className="text-2xl font-bold text-[#141210] mt-1">
              Blog / Instagram &amp; Social Feeds
            </h1>
            <p className="text-xs text-[#4a4640]">
              Set public post, reel, tweet, or YouTube URLs. Blank channels stay
              hidden on the storefront.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                onConfigChange({ socialUrls: { ...SOCIAL_FEED_DEFAULTS } })
              }
              className="admin-btn-secondary"
            >
              <RotateCcw size={13} /> Reset defaults
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void onPublish()}
              className="admin-btn-primary"
            >
              <Save size={14} /> {isSaving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 text-xs">
          {SOCIAL_CHANNELS.map((ch) => {
            const raw = urls[ch.key] || "";
            const resolved = resolveChannelEmbed(ch, raw);
            return (
              <div
                key={ch.key}
                className="rounded-2xl border border-[#e4dcc9] bg-[#fbf7ee] p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <strong className="text-sm text-[#141210]">
                    {ch.orderLabel} · {ch.name}
                  </strong>
                  <span
                    className={`admin-badge ${
                      !raw.trim()
                        ? "tone-slate"
                        : resolved.isRenderable
                          ? "tone-green"
                          : "tone-amber"
                    }`}
                  >
                    {!raw.trim()
                      ? "Hidden"
                      : resolved.isRenderable
                        ? "Ready"
                        : "Check URL"}
                  </span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={raw}
                    placeholder={ch.placeholder}
                    onChange={(e) => setUrl(ch.key, e.target.value)}
                    className="admin-input flex-1"
                  />
                  {raw.trim() && (
                    <button
                      type="button"
                      onClick={() => setUrl(ch.key, "")}
                      className="admin-btn-danger px-2.5"
                      aria-label={`Clear ${ch.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-[#4a4640]">{ch.helperText}</p>
              </div>
            );
          })}
        </div>
      </section>

      {liveChannels.length > 0 && (
        <section className="admin-card space-y-4">
          <h2 className="text-base font-bold text-[#141210]">
            Live Preview ({liveChannels.length}/4 active)
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {liveChannels.map((ch) => (
              <SocialChannelCard
                key={`${ch.key}-${urls[ch.key]}`}
                channel={ch}
                url={urls[ch.key] || ""}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export function HeroBannerEditor({
  config,
  isSaving,
  onConfigChange,
  onPublish,
}: CmsCommonProps) {
  const hero = config.hero;
  return (
    <div className="space-y-5 mt-6">
      <section className="admin-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="admin-eyebrow">
              <span /> HOMEPAGE HERO
            </p>
            <h1 className="text-2xl font-bold text-[#141210] mt-1">
              Homepage Banners
            </h1>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void onPublish()}
            className="admin-btn-primary"
          >
            <Save size={14} /> {isSaving ? "Saving…" : "Save Changes"}
          </button>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold">
          <input
            type="checkbox"
            checked={hero.enabled}
            onChange={(e) =>
              onConfigChange({ hero: { ...hero, enabled: e.target.checked } })
            }
          />
          Show Hero Banner on homepage
        </label>

        <div className="grid md:grid-cols-2 gap-4 text-xs">
          <label className="font-semibold text-[#3d3833]">
            Banner Image URL
            <input
              value={hero.bannerImage}
              onChange={(e) =>
                onConfigChange({
                  hero: { ...hero, bannerImage: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Alt Text
            <input
              value={hero.altText}
              onChange={(e) =>
                onConfigChange({ hero: { ...hero, altText: e.target.value } })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            CTA Button Text
            <input
              value={hero.buttonText}
              onChange={(e) =>
                onConfigChange({
                  hero: { ...hero, buttonText: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            CTA Destination URL
            <input
              value={hero.shopNowUrl}
              onChange={(e) =>
                onConfigChange({
                  hero: { ...hero, shopNowUrl: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
        </div>

        {hero.bannerImage && (
          <div className="rounded-2xl overflow-hidden border border-[#e4dcc9] bg-[#fbf7ee] max-h-64">
            <FallbackImage
              src={hero.bannerImage}
              fallbackSrc="/sites/farminix/banner-hero-ambassador.webp"
              alt={hero.altText}
              width={1200}
              height={675}
              className="w-full h-56 object-cover"
            />
          </div>
        )}
      </section>
    </div>
  );
}

export function HomePageTab({
  config,
  isSaving,
  onConfigChange,
  onPublish,
}: CmsCommonProps) {
  const [sub, setSub] = useState<
    "header" | "hero" | "offer" | "popular" | "sections" | "reviews"
  >("sections");
  const [newReview, setNewReview] = useState({
    author: "",
    rating: 5,
    text: "",
  });

  const moveSection = (idx: number, dir: -1 | 1) => {
    const next = [...config.sectionOrder];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    onConfigChange({ sectionOrder: next });
  };

  return (
    <div className="space-y-5 mt-6">
      <div className="admin-card py-3 px-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["sections", "Pages & Sections"],
              ["header", "Header & Logo"],
              ["hero", "Hero Banner"],
              ["offer", "Rice Offer Banner"],
              ["popular", "Popular Today"],
              ["reviews", "Rice Reviews"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSub(id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                sub === id
                  ? "bg-[#4f1891] text-white"
                  : "bg-[#f5efe4] text-[#4a4640]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          disabled={isSaving}
          onClick={() => void onPublish()}
          className="admin-btn-primary"
        >
          <Save size={14} /> {isSaving ? "Saving…" : "Save Changes"}
        </button>
      </div>

      {sub === "sections" && (
        <section className="admin-card space-y-3">
          <h2 className="text-lg font-bold text-[#141210]">
            Homepage Section Sequence &amp; Visibility
          </h2>
          {config.sectionOrder.map((sec, idx) => (
            <div
              key={sec.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e4dcc9] bg-[#fbf7ee] px-4 py-3 text-xs"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-[#4f1891]">
                  #{idx + 1}
                </span>
                <strong className="text-sm text-[#141210]">{sec.label}</strong>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveSection(idx, -1)}
                  className="admin-btn-secondary py-1 px-2"
                  aria-label={`Move ${sec.label} up`}
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  disabled={idx === config.sectionOrder.length - 1}
                  onClick={() => moveSection(idx, 1)}
                  className="admin-btn-secondary py-1 px-2"
                  aria-label={`Move ${sec.label} down`}
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onConfigChange({
                      sectionOrder: config.sectionOrder.map((item) =>
                        item.id === sec.id
                          ? { ...item, enabled: !item.enabled }
                          : item
                      ),
                    })
                  }
                  className="admin-btn-secondary py-1 px-3 text-[11px]"
                >
                  {sec.enabled ? (
                    <>
                      <Eye size={12} /> Shown
                    </>
                  ) : (
                    <>
                      <EyeOff size={12} /> Hidden
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {sub === "header" && (
        <section className="admin-card grid md:grid-cols-2 gap-4 text-xs">
          <h2 className="md:col-span-2 text-lg font-bold text-[#141210]">
            Main Header &amp; Logo
          </h2>
          <label className="font-semibold text-[#3d3833]">
            Logo URL
            <input
              value={config.header.logoUrl}
              onChange={(e) =>
                onConfigChange({
                  header: { ...config.header, logoUrl: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Logo Alt Text
            <input
              value={config.header.logoAlt}
              onChange={(e) =>
                onConfigChange({
                  header: { ...config.header, logoAlt: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Cart Button Label
            <input
              value={config.header.cartButtonText}
              onChange={(e) =>
                onConfigChange({
                  header: {
                    ...config.header,
                    cartButtonText: e.target.value,
                  },
                })
              }
              className="admin-input mt-1"
            />
          </label>
        </section>
      )}

      {sub === "hero" && (
        <HeroBannerEditor
          config={config}
          isSaving={isSaving}
          onConfigChange={onConfigChange}
          onPublish={onPublish}
        />
      )}

      {sub === "offer" && (
        <section className="admin-card grid md:grid-cols-2 gap-4 text-xs">
          <h2 className="md:col-span-2 text-lg font-bold text-[#141210]">
            Featured Rice Offer Banner
          </h2>
          <label className="font-semibold text-[#3d3833]">
            Featured Product
            <select
              value={config.featuredOffer.productId}
              onChange={(e) =>
                onConfigChange({
                  featuredOffer: {
                    ...config.featuredOffer,
                    productId: e.target.value,
                  },
                })
              }
              className="admin-input mt-1"
            >
              {config.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="font-semibold text-[#3d3833]">
            Eyebrow Label
            <input
              value={config.featuredOffer.eyebrow}
              onChange={(e) =>
                onConfigChange({
                  featuredOffer: {
                    ...config.featuredOffer,
                    eyebrow: e.target.value,
                  },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833] md:col-span-2">
            Title
            <input
              value={config.featuredOffer.title}
              onChange={(e) =>
                onConfigChange({
                  featuredOffer: {
                    ...config.featuredOffer,
                    title: e.target.value,
                  },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833] md:col-span-2">
            Description
            <textarea
              rows={2}
              value={config.featuredOffer.description}
              onChange={(e) =>
                onConfigChange({
                  featuredOffer: {
                    ...config.featuredOffer,
                    description: e.target.value,
                  },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Gradient Start Color
            <input
              type="color"
              value={config.featuredOffer.backgroundStart}
              onChange={(e) =>
                onConfigChange({
                  featuredOffer: {
                    ...config.featuredOffer,
                    backgroundStart: e.target.value,
                  },
                })
              }
              className="mt-1 h-10 w-full rounded-lg border border-[#e4dcc9]"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Gradient End Color
            <input
              type="color"
              value={config.featuredOffer.backgroundEnd}
              onChange={(e) =>
                onConfigChange({
                  featuredOffer: {
                    ...config.featuredOffer,
                    backgroundEnd: e.target.value,
                  },
                })
              }
              className="mt-1 h-10 w-full rounded-lg border border-[#e4dcc9]"
            />
          </label>
        </section>
      )}

      {sub === "popular" && (
        <section className="admin-card space-y-4 text-xs">
          <h2 className="text-lg font-bold text-[#141210]">Popular Today</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <label className="font-semibold text-[#3d3833]">
              Title
              <input
                value={config.popularProducts.title}
                onChange={(e) =>
                  onConfigChange({
                    popularProducts: {
                      ...config.popularProducts,
                      title: e.target.value,
                    },
                  })
                }
                className="admin-input mt-1"
              />
            </label>
            <label className="font-semibold text-[#3d3833]">
              Subtitle
              <input
                value={config.popularProducts.subtitle}
                onChange={(e) =>
                  onConfigChange({
                    popularProducts: {
                      ...config.popularProducts,
                      subtitle: e.target.value,
                    },
                  })
                }
                className="admin-input mt-1"
              />
            </label>
          </div>
          <div className="space-y-2">
            <strong className="block text-[#3d3833]">
              Featured Product IDs
            </strong>
            <div className="flex flex-wrap gap-2">
              {config.products.map((p) => {
                const selected = config.popularProducts.featuredProductIds.includes(
                  p.id
                );
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      const next = selected
                        ? config.popularProducts.featuredProductIds.filter(
                            (id) => id !== p.id
                          )
                        : [...config.popularProducts.featuredProductIds, p.id];
                      onConfigChange({
                        popularProducts: {
                          ...config.popularProducts,
                          featuredProductIds: next,
                        },
                      });
                    }}
                    className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold ${
                      selected
                        ? "border-[#141210] bg-[#4f1891] text-white"
                        : "border-[#e4dcc9] bg-white text-[#4a4640]"
                    }`}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {sub === "reviews" && (
        <section className="admin-card space-y-4 text-xs">
          <h2 className="text-lg font-bold text-[#141210]">Rice Reviews</h2>
          <div className="space-y-2.5">
            {config.riceReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-[#e4dcc9] bg-[#fbf7ee] p-3.5 flex flex-wrap justify-between gap-3"
              >
                <div>
                  <strong className="text-[#141210]">
                    {rev.author} · {"★".repeat(rev.rating)}
                  </strong>
                  <p className="text-[#4a4640] mt-1">{rev.text}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onConfigChange({
                      riceReviews: config.riceReviews.filter(
                        (r) => r.id !== rev.id
                      ),
                    })
                  }
                  className="admin-btn-danger py-1 px-2.5"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
          <div className="grid sm:grid-cols-4 gap-3 pt-2 border-t border-[#e4dcc9]">
            <input
              placeholder="Customer name"
              value={newReview.author}
              onChange={(e) =>
                setNewReview({ ...newReview, author: e.target.value })
              }
              className="admin-input"
            />
            <select
              value={newReview.rating}
              onChange={(e) =>
                setNewReview({ ...newReview, rating: Number(e.target.value) })
              }
              className="admin-input"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} Stars
                </option>
              ))}
            </select>
            <input
              placeholder="Review comment"
              value={newReview.text}
              onChange={(e) =>
                setNewReview({ ...newReview, text: e.target.value })
              }
              className="admin-input sm:col-span-2"
            />
            <button
              type="button"
              onClick={() => {
                if (!newReview.author.trim() || !newReview.text.trim()) return;
                onConfigChange({
                  riceReviews: [
                    ...config.riceReviews,
                    {
                      id: `rev-${Date.now().toString(36)}`,
                      author: newReview.author.trim(),
                      rating: newReview.rating,
                      date: new Date().toISOString().slice(0, 10),
                      text: newReview.text.trim(),
                      enabled: true,
                    },
                  ],
                });
                setNewReview({ author: "", rating: 5, text: "" });
              }}
              className="admin-btn-primary sm:col-span-4 w-fit"
            >
              <Plus size={14} /> Add Review
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

export function OffersPageEditor({
  config,
  isSaving,
  onConfigChange,
  onPublish,
}: CmsCommonProps) {
  const o = config.offersPage;
  return (
    <div className="space-y-5 mt-6">
      <section className="admin-card space-y-5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="admin-eyebrow">
              <span /> OFFERS &amp; DEALS PAGE
            </p>
            <h1 className="text-2xl font-bold text-[#141210] mt-1">
              Offers &amp; Banners
            </h1>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void onPublish()}
            className="admin-btn-primary"
          >
            <Save size={14} /> {isSaving ? "Saving…" : "Save Changes"}
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <label className="font-semibold text-[#3d3833]">
            Top Banner Badge
            <input
              value={o.badge}
              onChange={(e) =>
                onConfigChange({
                  offersPage: { ...o, badge: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Campaign Coupon Code
            <input
              value={o.couponCode}
              onChange={(e) =>
                onConfigChange({
                  offersPage: {
                    ...o,
                    couponCode: e.target.value.toUpperCase(),
                  },
                })
              }
              className="admin-input mt-1 uppercase font-mono"
            />
          </label>
          <label className="font-semibold text-[#3d3833] md:col-span-2">
            Main Hero Title
            <input
              value={o.title}
              onChange={(e) =>
                onConfigChange({
                  offersPage: { ...o, title: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833] md:col-span-2">
            Hero Subtitle
            <textarea
              rows={2}
              value={o.subtitle}
              onChange={(e) =>
                onConfigChange({
                  offersPage: { ...o, subtitle: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Countdown Clock (Hours)
            <input
              type="number"
              min={1}
              value={o.countdownHours}
              onChange={(e) =>
                onConfigChange({
                  offersPage: {
                    ...o,
                    countdownHours: Number(e.target.value),
                  },
                })
              }
              className="admin-input mt-1"
            />
          </label>
        </div>
      </section>
    </div>
  );
}

export function GeneralSettingsEditor({
  config,
  isSaving,
  onConfigChange,
  onPublish,
}: CmsCommonProps) {
  const m = config.manufacturerPage;
  return (
    <div className="space-y-5 mt-6">
      <section className="admin-card space-y-5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="admin-eyebrow">
              <span /> BRAND &amp; STATUTORY SETTINGS
            </p>
            <h1 className="text-2xl font-bold text-[#141210] mt-1">
              General Settings
            </h1>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void onPublish()}
            className="admin-btn-primary"
          >
            <Save size={14} /> {isSaving ? "Saving…" : "Save Changes"}
          </button>
        </div>

        <h2 className="text-sm font-bold text-[#141210]">Brand Theme Colors</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(
            [
              ["colorPrimary", "Primary Brand"],
              ["colorSecondary", "Secondary Green"],
              ["colorAccent", "Accent Gold"],
              ["colorBackground", "Page Background"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="font-semibold text-[#3d3833]">
              {label}
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="color"
                  value={config.theme[key] || "#4F1891"}
                  onChange={(e) =>
                    onConfigChange({
                      theme: { ...config.theme, [key]: e.target.value },
                    })
                  }
                  className="h-9 w-12 rounded border border-[#e4dcc9]"
                />
                <input
                  value={config.theme[key] || ""}
                  onChange={(e) =>
                    onConfigChange({
                      theme: { ...config.theme, [key]: e.target.value },
                    })
                  }
                  className="admin-input py-1.5 font-mono text-[11px]"
                />
              </div>
            </label>
          ))}
        </div>

        <h2 className="text-sm font-bold text-[#141210] pt-2">
          Statutory &amp; Contact Credentials
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          <label className="font-semibold text-[#3d3833]">
            FSSAI License Number
            <input
              value={m.fssaiLicense}
              onChange={(e) =>
                onConfigChange({
                  manufacturerPage: { ...m, fssaiLicense: e.target.value },
                })
              }
              className="admin-input mt-1 font-mono"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Support Helpline
            <input
              value={m.contactPhone}
              onChange={(e) =>
                onConfigChange({
                  manufacturerPage: { ...m, contactPhone: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Support Email
            <input
              value={m.contactEmail}
              onChange={(e) =>
                onConfigChange({
                  manufacturerPage: { ...m, contactEmail: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Support Hours
            <input
              value={m.supportHours}
              onChange={(e) =>
                onConfigChange({
                  manufacturerPage: { ...m, supportHours: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
        </div>

        <div className="rounded-2xl border border-[#c0261a] bg-[#fef2f2] p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <strong className="text-sm text-[#991b1b] block">
              Danger Zone — Reset Store Config
            </strong>
            <p className="text-xs text-[#c0261a]">
              Restores default catalog, theme, banners, and copy in the draft
              (orders &amp; users are untouched).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!window.confirm("Reset all store settings to defaults?")) return;
              onConfigChange(buildDefaultSiteConfig());
            }}
            className="admin-btn-danger"
          >
            <RotateCcw size={13} /> Reset to Defaults
          </button>
        </div>
      </section>
    </div>
  );
}

export function ContentSectionEditor({
  section,
  config,
  isSaving,
  onConfigChange,
  onPublish,
}: CmsCommonProps & {
  section: "about" | "reach-out" | "careers" | "manufacturer" | "footer";
}) {
  const headerBar = (
    title: string,
    href: string,
    eyebrow: string
  ) => (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="admin-eyebrow">
          <span /> {eyebrow}
        </p>
        <h1 className="text-2xl font-bold text-[#141210] mt-1">{title}</h1>
      </div>
      <div className="flex gap-2">
        <Link href={href} target="_blank" className="admin-btn-secondary">
          Preview <ExternalLink size={13} />
        </Link>
        <button
          type="button"
          disabled={isSaving}
          onClick={() => void onPublish()}
          className="admin-btn-primary"
        >
          <Save size={14} /> {isSaving ? "Saving…" : "Save Changes"}
        </button>
      </div>
    </div>
  );

  if (section === "about") {
    const a = config.aboutPage;
    return (
      <section className="admin-card space-y-5 mt-6 text-xs">
        {headerBar("About Farminix", "/about", "BRAND STORY CMS")}
        <div className="grid md:grid-cols-2 gap-4">
          <label className="font-semibold text-[#3d3833] md:col-span-2">
            Headline
            <input
              value={a.headline}
              onChange={(e) =>
                onConfigChange({ aboutPage: { ...a, headline: e.target.value } })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833] md:col-span-2">
            Mission Statement
            <textarea
              rows={3}
              value={a.subheadline}
              onChange={(e) =>
                onConfigChange({
                  aboutPage: { ...a, subheadline: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833] md:col-span-2">
            Founder&apos;s Reflection
            <textarea
              rows={4}
              value={a.founderLetter}
              onChange={(e) =>
                onConfigChange({
                  aboutPage: { ...a, founderLetter: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
        </div>
      </section>
    );
  }

  if (section === "manufacturer") {
    const m = config.manufacturerPage;
    return (
      <section className="admin-card space-y-5 mt-6 text-xs">
        {headerBar("Manufacturer", "/manufacturer", "ORIGIN & COMPLIANCE")}
        <div className="grid md:grid-cols-2 gap-4">
          <label className="font-semibold text-[#3d3833]">
            Manufactured By
            <input
              value={m.manufacturedBy}
              onChange={(e) =>
                onConfigChange({
                  manufacturerPage: { ...m, manufacturedBy: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Marketed By
            <input
              value={m.marketedBy}
              onChange={(e) =>
                onConfigChange({
                  manufacturerPage: { ...m, marketedBy: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833] md:col-span-2">
            Corporate Address
            <textarea
              rows={3}
              value={m.address}
              onChange={(e) =>
                onConfigChange({
                  manufacturerPage: { ...m, address: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
        </div>
      </section>
    );
  }

  if (section === "reach-out") {
    const r = config.reachOutPage;
    return (
      <section className="admin-card space-y-5 mt-6 text-xs">
        {headerBar("Reach Out Page", "/reach-out", "LOCATIONS & CONTACTS")}
        <div className="grid md:grid-cols-2 gap-4">
          <label className="font-semibold text-[#3d3833]">
            Title
            <input
              value={r.title}
              onChange={(e) =>
                onConfigChange({
                  reachOutPage: { ...r, title: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Badge
            <input
              value={r.badge}
              onChange={(e) =>
                onConfigChange({
                  reachOutPage: { ...r, badge: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
        </div>
        <div className="space-y-3">
          {r.locations.map((loc) => (
            <div
              key={loc.id}
              className="rounded-xl border border-[#e4dcc9] bg-[#fbf7ee] p-4 grid md:grid-cols-2 gap-3"
            >
              <strong className="md:col-span-2 text-sm text-[#141210]">
                {loc.label}
              </strong>
              <input
                value={loc.phone}
                onChange={(e) =>
                  onConfigChange({
                    reachOutPage: {
                      ...r,
                      locations: r.locations.map((l) =>
                        l.id === loc.id ? { ...l, phone: e.target.value } : l
                      ),
                    },
                  })
                }
                placeholder="Phone"
                className="admin-input"
              />
              <input
                value={loc.email}
                onChange={(e) =>
                  onConfigChange({
                    reachOutPage: {
                      ...r,
                      locations: r.locations.map((l) =>
                        l.id === loc.id ? { ...l, email: e.target.value } : l
                      ),
                    },
                  })
                }
                placeholder="Email"
                className="admin-input"
              />
              <textarea
                rows={2}
                value={loc.address}
                onChange={(e) =>
                  onConfigChange({
                    reachOutPage: {
                      ...r,
                      locations: r.locations.map((l) =>
                        l.id === loc.id ? { ...l, address: e.target.value } : l
                      ),
                    },
                  })
                }
                className="admin-input md:col-span-2"
              />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (section === "careers") {
    const c = config.careersPage;
    return (
      <section className="admin-card space-y-5 mt-6 text-xs">
        {headerBar("Careers Page", "/careers", "RECRUITMENT CMS")}
        <label className="inline-flex items-center gap-2 font-semibold">
          <input
            type="checkbox"
            checked={c.enabled}
            onChange={(e) =>
              onConfigChange({
                careersPage: { ...c, enabled: e.target.checked },
              })
            }
          />
          Show Careers page publicly
        </label>
        <div className="grid md:grid-cols-2 gap-4">
          <label className="font-semibold text-[#3d3833]">
            Title
            <input
              value={c.title}
              onChange={(e) =>
                onConfigChange({ careersPage: { ...c, title: e.target.value } })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Form Heading
            <input
              value={c.formHeading}
              onChange={(e) =>
                onConfigChange({
                  careersPage: { ...c, formHeading: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833] md:col-span-2">
            Subtitle
            <textarea
              rows={2}
              value={c.subtitle}
              onChange={(e) =>
                onConfigChange({
                  careersPage: { ...c, subtitle: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
        </div>
      </section>
    );
  }

  const f = config.footer;
  return (
    <section className="admin-card space-y-5 mt-6 text-xs">
      {headerBar("Store Footer", "/", "FOOTER & WHATSAPP ROUTING")}
      <div className="grid md:grid-cols-2 gap-4">
        <label className="font-semibold text-[#3d3833] md:col-span-2">
          Brand Bio
          <textarea
            rows={2}
            value={f.bio}
            onChange={(e) =>
              onConfigChange({ footer: { ...f, bio: e.target.value } })
            }
            className="admin-input mt-1"
          />
        </label>
        <label className="font-semibold text-[#3d3833]">
          Copyright Notice
          <input
            value={f.copyright}
            onChange={(e) =>
              onConfigChange({ footer: { ...f, copyright: e.target.value } })
            }
            className="admin-input mt-1"
          />
        </label>
        <label className="font-semibold text-[#3d3833]">
          WhatsApp Number
          <input
            value={f.whatsappNumber}
            onChange={(e) =>
              onConfigChange({
                footer: { ...f, whatsappNumber: e.target.value },
              })
            }
            className="admin-input mt-1"
          />
        </label>
        <label className="font-semibold text-[#3d3833] md:col-span-2">
          Prefilled WhatsApp Message
          <input
            value={f.whatsappMessage}
            onChange={(e) =>
              onConfigChange({
                footer: { ...f, whatsappMessage: e.target.value },
              })
            }
            className="admin-input mt-1"
          />
        </label>
      </div>
      <div className="flex flex-wrap gap-3 pt-2 border-t border-[#e4dcc9]">
        <Link href="/refund-policy" target="_blank" className="admin-btn-secondary">
          Refund Policy <ExternalLink size={12} />
        </Link>
        <Link href="/privacy-policy" target="_blank" className="admin-btn-secondary">
          Privacy Policy <ExternalLink size={12} />
        </Link>
        <Link href="/terms-and-conditions" target="_blank" className="admin-btn-secondary">
          Terms &amp; Conditions <ExternalLink size={12} />
        </Link>
      </div>
    </section>
  );
}
