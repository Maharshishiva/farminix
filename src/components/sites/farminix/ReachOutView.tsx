"use client";

import Link from "next/link";
import { ArrowUpRight, Building2, Factory, Mail, Phone, Warehouse } from "lucide-react";
import { REACH_OUT_PAGE_DATA } from "@/lib/farminix/data";
import { PageHero } from "./PageHero";

export function ReachOutView() {
  const data = REACH_OUT_PAGE_DATA;
  const locations = data.locations.filter((l) => l.enabled);
  const icons = [Factory, Building2, Warehouse];

  return (
    <div className="store-information-page store-reach-page pb-20 min-h-[75vh]">
      <PageHero
        eyebrow={data.badge}
        title={data.title}
        description={data.subtitle}
      />

      <div className="store-container pt-12 md:pt-14">
        <div className="grid lg:grid-cols-3 gap-6 items-stretch">
          {locations.map((loc, idx) => {
            const Icon = icons[idx % icons.length];
            const mapQuery = encodeURIComponent(
              [loc.name, loc.address].filter(Boolean).join(", ")
            );
            return (
              <article
                key={loc.id}
                className="bg-white border border-[#e4dcc9] rounded-3xl p-6 md:p-8 flex flex-col shadow-[0_14px_30px_-24px_rgba(20,18,16,0.22)]"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="w-13 h-13 bg-[#ffdf23] border border-[#e4dcc9] rounded-2xl flex items-center justify-center text-[#141210]">
                    <Icon size={24} strokeWidth={2} />
                  </div>
                  <span className="zoff-font-mono text-sm font-bold text-[#4a4640] tracking-widest">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>

                <h2 className="zoff-font-display text-2xl font-extrabold text-[#141210]">
                  {loc.label}
                </h2>
                {loc.name && (
                  <p className="mt-2 zoff-font-mono text-[11px] tracking-wider font-bold text-[#4f1891] leading-relaxed">
                    {loc.name}
                  </p>
                )}

                <address className="not-italic mt-4 text-[#3d3833] text-sm leading-7 flex-1 whitespace-pre-wrap">
                  {loc.address}
                </address>

                <div className="mt-6 pt-5 border-t border-dashed border-[#141210]/20 space-y-4">
                  {loc.phone && (
                    <a
                      href={`tel:${loc.phone.replace(/[^+\d]/g, "")}`}
                      className="flex gap-3 items-start group"
                    >
                      <Phone
                        size={18}
                        className="text-[#4f1891] mt-0.5 shrink-0"
                      />
                      <span>
                        <span className="zoff-font-mono text-[10px] uppercase tracking-wider font-bold text-[#4a4640] block">
                          Customer Care
                        </span>
                        <span className="text-sm font-bold text-[#141210] group-hover:text-[#4f1891]">
                          {loc.phone}
                        </span>
                      </span>
                    </a>
                  )}

                  {loc.email && (
                    <a
                      href={`mailto:${loc.email}`}
                      className="flex gap-3 items-start group"
                    >
                      <Mail
                        size={18}
                        className="text-[#4f1891] mt-0.5 shrink-0"
                      />
                      <span className="min-w-0">
                        <span className="zoff-font-mono text-[10px] uppercase tracking-wider font-bold text-[#4a4640] block">
                          Email
                        </span>
                        <span className="text-sm font-semibold text-[#141210] group-hover:text-[#4f1891] break-all">
                          {loc.email}
                        </span>
                      </span>
                    </a>
                  )}

                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                    target="_blank"
                    rel="noreferrer"
                    className="zoff-btn-yellow w-full justify-between px-4 min-h-[42px] text-xs"
                  >
                    <span>Find on maps</span>
                    <ArrowUpRight size={17} />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-10 border border-[#e4dcc9] bg-white rounded-3xl p-6 sm:p-8 flex flex-wrap justify-between items-center gap-4 shadow-[0_14px_30px_-24px_rgba(20,18,16,0.22)]">
          <div>
            <h2 className="zoff-font-display font-extrabold text-xl text-[#141210]">
              Have a question or a concern?
            </h2>
            <p className="text-sm text-[#4a4640] mt-1">
              Send your message through our enquiry page.
            </p>
          </div>
          <Link href="/queries" className="store-button">
            Any Queries?
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}
