"use client";

import { Camera, ExternalLink } from "lucide-react";
import { SOCIAL_BLOG_CONFIG } from "@/lib/farminix/data";
import {
  getInstagramEmbedUrl,
  isDirectVideoUrl,
} from "@/lib/farminix/utils";

export function SocialBlog() {
  if (!SOCIAL_BLOG_CONFIG.enabled) return null;

  const entries = SOCIAL_BLOG_CONFIG.entries
    .filter((e) => e.enabled && e.mediaUrl.trim())
    .sort((a, b) => a.order - b.order);

  return (
    <section
      className="store-social-section relative z-0 isolate w-full py-12 sm:py-16 bg-gradient-to-b from-white via-purple-50/30 to-white"
      aria-labelledby="farminix-social-blog-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.24em] text-purple-600 mb-2 flex items-center gap-2">
              <Camera className="w-4 h-4" /> Farminix updates
            </p>
            <h2
              id="farminix-social-blog-title"
              className="text-2xl sm:text-3xl font-black text-slate-900"
            >
              {SOCIAL_BLOG_CONFIG.title}
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              {SOCIAL_BLOG_CONFIG.subtitle}
            </p>
          </div>
          <span className="text-xs font-bold text-slate-400">
            Shared by Farminix
          </span>
        </div>

        {entries.length === 0 ? (
          <div className="social-empty-stories">
            <div className="social-empty-intro">
              <span>THE FARMINIX JOURNAL</span>
              <h3>Good food has a story.</h3>
              <p>
                Our latest kitchen moments, farm stories and quick recipes will
                find a home here.
              </p>
            </div>
            <div className="social-empty-visuals">
              <img
                src="/sites/farminix/cat_rice.jpg"
                alt="Rice and grains"
                loading="lazy"
              />
              <img
                src="/sites/farminix/cat_masala.jpg"
                alt="Indian spices"
                loading="lazy"
              />
              <img
                src="/sites/farminix/cat_dals.jpg"
                alt="Dals and pulses"
                loading="lazy"
              />
            </div>
            <span className="social-empty-note">
              <Camera className="w-4 h-4" /> Reels &amp; stories coming soon
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {entries.map((entry) => {
              const embedUrl = getInstagramEmbedUrl(entry.mediaUrl);
              return (
                <article
                  key={entry.id}
                  className="relative z-0 isolate overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="aspect-[4/5] overflow-hidden bg-slate-950 relative isolate z-0 [contain:layout_paint]">
                    {isDirectVideoUrl(entry.mediaUrl) ? (
                      <video
                        className="w-full h-full object-cover"
                        src={entry.mediaUrl}
                        controls
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="auto"
                      />
                    ) : embedUrl ? (
                      <iframe
                        className="absolute inset-0 h-full w-full border-0 bg-black"
                        src={embedUrl}
                        title={entry.title || "Farminix Instagram video"}
                        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                        allowFullScreen
                        loading="eager"
                      />
                    ) : (
                      <a
                        href={entry.mediaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full h-full flex flex-col items-center justify-center gap-3 text-white bg-gradient-to-br from-purple-700 to-purple-950 p-6"
                      >
                        <ExternalLink className="w-8 h-8" />
                        <span className="text-sm font-bold">
                          View on Instagram
                        </span>
                      </a>
                    )}
                  </div>
                  <div className="p-5 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-black text-slate-900">
                        {entry.title}
                      </h3>
                      {entry.caption && (
                        <p className="text-xs text-slate-500 mt-1">
                          {entry.caption}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
