"use client";

import { Building2, Clock, Factory, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { MANUFACTURER_DATA } from "@/lib/farminix/data";
import { useStore } from "./StoreContext";
import { PageHero } from "./PageHero";

export function ManufacturerView() {
  const { siteConfig } = useStore();
  const mCfg = siteConfig.manufacturerPage;
  const phone = mCfg.contactPhone || MANUFACTURER_DATA.marketedBy.phone;
  const email = mCfg.contactEmail || MANUFACTURER_DATA.marketedBy.email;
  const address = mCfg.address || MANUFACTURER_DATA.marketedBy.address;
  const cards = [
    {
      key: "manufacturedBy",
      label: "Manufactured By",
      Icon: Factory,
      info: {
        ...MANUFACTURER_DATA.manufacturedBy,
        name: mCfg.manufacturedBy || MANUFACTURER_DATA.manufacturedBy.name,
        phone,
        email,
      },
      accent: "#ffdf23",
    },
    {
      key: "marketedBy",
      label: "Marketed By",
      Icon: Building2,
      info: {
        ...MANUFACTURER_DATA.marketedBy,
        name: mCfg.marketedBy || MANUFACTURER_DATA.marketedBy.name,
        address,
        phone,
        email,
      },
      accent: "#dff1dc",
    },
  ];

  return (
    <div className="store-information-page store-manufacturer-page min-h-[70vh]">
      <PageHero
        eyebrow="The people behind the grain"
        title="Rooted in quality."
        description="Meet the manufacturing and marketing teams bringing Farminix from our farms to your family's table."
      />

      <div className="store-container store-section">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {cards.map(({ key, label, Icon, info, accent }) => (
            <section
              key={key}
              className="rounded-3xl border border-[#e4dcc9] bg-white p-6 sm:p-9 shadow-[0_16px_36px_-26px_rgba(20,18,16,0.24)]"
            >
              <div className="mb-6 flex items-center gap-3">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#e4dcc9] text-[#141210]"
                  style={{ backgroundColor: accent }}
                >
                  <Icon aria-hidden="true" className="h-6 w-6" />
                </span>
                <h2 className="zoff-font-mono text-xs font-bold uppercase tracking-wider text-[#4f1891]">
                  {label}
                </h2>
              </div>

              <h3 className="zoff-font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141210]">
                {info.name}
              </h3>

              <address className="mt-6 space-y-5 text-sm leading-7 text-[#3d3833] not-italic">
                <div className="flex gap-3">
                  <MapPin
                    aria-hidden="true"
                    className="mt-1 h-5 w-5 shrink-0 text-[#4f1891]"
                  />
                  <p>{info.address}</p>
                </div>

                <div className="border-t border-dashed border-[#141210]/20 pt-5 space-y-4">
                  <div className="flex gap-3">
                    <Phone
                      aria-hidden="true"
                      className="mt-1 h-5 w-5 shrink-0 text-[#4f1891]"
                    />
                    <p>
                      <span className="block zoff-font-mono text-[11px] font-bold uppercase text-[#4a4640]">
                        Customer Care No.:
                      </span>
                      <a
                        href={`tel:${info.phone.replace(/\s/g, "")}`}
                        className="font-bold text-[#141210] hover:text-[#4f1891]"
                      >
                        {info.phone}
                      </a>
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <Mail
                      aria-hidden="true"
                      className="mt-1 h-5 w-5 shrink-0 text-[#4f1891]"
                    />
                    <p className="min-w-0">
                      <span className="block zoff-font-mono text-[11px] font-bold uppercase text-[#4a4640]">
                        Email:
                      </span>
                      <a
                        href={`mailto:${info.email}`}
                        className="break-words font-bold text-[#141210] hover:text-[#4f1891]"
                      >
                        {info.email}
                      </a>
                    </p>
                  </div>
                </div>
              </address>
            </section>
          ))}
        </div>

        {(mCfg.fssaiLicense || mCfg.supportHours) && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-8 rounded-2xl border border-[#e4dcc9] bg-white px-6 py-4 text-xs text-[#3d3833] shadow-[0_12px_28px_-24px_rgba(20,18,16,0.2)]">
            {mCfg.fssaiLicense && (
              <span className="inline-flex items-center gap-2 font-semibold">
                <ShieldCheck className="h-4 w-4 text-[#138a44]" aria-hidden="true" />
                FSSAI Lic. No.:{" "}
                <strong className="zoff-font-mono text-[#141210]">
                  {mCfg.fssaiLicense}
                </strong>
              </span>
            )}
            {mCfg.supportHours && (
              <span className="inline-flex items-center gap-2 font-semibold">
                <Clock className="h-4 w-4 text-[#4f1891]" aria-hidden="true" />
                Support Hours:{" "}
                <strong className="text-[#141210]">{mCfg.supportHours}</strong>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
