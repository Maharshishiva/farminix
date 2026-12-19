"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CreditCard,
  ExternalLink,
  MapPin,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import {
  DEFAULT_GORANTLA_AREA,
  type SiteConfigState,
} from "@/lib/farminix/siteConfigTypes";
import type { CouponConfig } from "@/types/farminix";
import { generateCouponCode } from "./adminUtils";

interface CartCouponsTabProps {
  config: SiteConfigState;
  isSaving: boolean;
  onConfigChange: (patch: Partial<SiteConfigState>) => void;
  onPublish: () => Promise<void>;
}

export function CartCouponsTab({
  config,
  isSaving,
  onConfigChange,
  onPublish,
}: CartCouponsTabProps) {
  const [couponDraft, setCouponDraft] = useState<CouponConfig>({
    code: "",
    enabled: true,
    description: "10% OFF on orders over ₹500",
    minimumSpend: 500,
    discountPercentage: 10,
  });

  const cart = config.cart;

  const addCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = couponDraft.code.trim().toUpperCase();
    if (!clean) return;
    const filtered = cart.coupons.filter(
      (c) => c.code.toUpperCase() !== clean
    );
    onConfigChange({
      cart: {
        ...cart,
        coupons: [{ ...couponDraft, code: clean }, ...filtered],
      },
    });
    setCouponDraft({
      code: "",
      enabled: true,
      description: "",
      minimumSpend: 500,
      discountPercentage: 10,
    });
  };

  const toggleCoupon = (code: string) => {
    onConfigChange({
      cart: {
        ...cart,
        coupons: cart.coupons.map((c) =>
          c.code === code ? { ...c, enabled: !c.enabled } : c
        ),
      },
    });
  };

  const removeCoupon = (code: string) => {
    if (!window.confirm(`Delete coupon ${code}?`)) return;
    onConfigChange({
      cart: {
        ...cart,
        coupons: cart.coupons.filter((c) => c.code !== code),
      },
    });
  };

  return (
    <div className="space-y-5 mt-6">
      <section className="admin-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="admin-eyebrow">
              <span /> PROMOTIONS &amp; BAG FEES
            </p>
            <h1 className="text-2xl font-bold text-[#141210] mt-1">
              Cart &amp; Coupons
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

        <label className="inline-flex items-center gap-2 text-xs font-bold text-[#141210]">
          <input
            type="checkbox"
            checked={cart.couponsEnabled}
            onChange={(e) =>
              onConfigChange({
                cart: { ...cart, couponsEnabled: e.target.checked },
              })
            }
          />
          Enable coupons across the store
        </label>

        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <label className="font-semibold text-[#3d3833]">
            Handling &amp; Packaging Fee (₹)
            <input
              type="number"
              min={0}
              value={cart.handlingFee}
              onChange={(e) =>
                onConfigChange({
                  cart: { ...cart, handlingFee: Number(e.target.value) },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Default Delivery Fee (₹)
            <input
              type="number"
              min={0}
              value={cart.deliveryFee}
              onChange={(e) =>
                onConfigChange({
                  cart: { ...cart, deliveryFee: Number(e.target.value) },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Free Delivery Threshold (₹)
            <input
              type="number"
              min={0}
              value={cart.freeDeliveryThreshold}
              onChange={(e) =>
                onConfigChange({
                  cart: {
                    ...cart,
                    freeDeliveryThreshold: Number(e.target.value),
                  },
                })
              }
              className="admin-input mt-1"
            />
          </label>
        </div>
      </section>

      <section className="admin-card space-y-4">
        <h2 className="text-base font-bold text-[#141210]">
          Active &amp; Saved Coupons ({cart.coupons.length})
        </h2>

        <div className="space-y-2.5">
          {cart.coupons.map((c) => {
            const isHighRisk = c.enabled && c.discountPercentage >= 50;
            return (
              <div
                key={c.code}
                className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 text-xs ${
                  isHighRisk
                    ? "border-[#141210] bg-[#fff9dc]"
                    : "border-[#e4dcc9] bg-[#fbf7ee]"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 font-mono text-sm font-bold text-[#4f1891]">
                      <Tag size={14} /> {c.code}
                    </span>
                    <span className="admin-badge tone-green">
                      {c.discountPercentage}% OFF
                    </span>
                    <span className="admin-badge tone-slate">
                      Min ₹{c.minimumSpend}
                    </span>
                    {!c.enabled && (
                      <span className="admin-badge tone-rose">Disabled</span>
                    )}
                    {isHighRisk && (
                      <span className="admin-badge tone-amber">
                        <AlertTriangle size={12} /> High discount warning
                      </span>
                    )}
                  </div>
                  <p className="text-[#4a4640]">{c.description}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleCoupon(c.code)}
                    className="admin-btn-secondary py-1 px-3 text-[11px]"
                  >
                    {c.enabled ? "Disable" : "Enable"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeCoupon(c.code)}
                    className="admin-btn-danger py-1 px-3 text-[11px]"
                  >
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={addCoupon}
          className="rounded-2xl border border-dashed border-[#141210] bg-[#fff9dc] p-4 space-y-3 text-xs"
        >
          <h3 className="font-bold text-[#240c42]">Add or Replace Coupon</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="flex gap-1.5 items-end">
              <label className="flex-1 font-semibold text-[#3d3833]">
                Code
                <input
                  required
                  value={couponDraft.code}
                  onChange={(e) =>
                    setCouponDraft({
                      ...couponDraft,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="WELCOME10"
                  className="admin-input mt-1 uppercase font-mono"
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  setCouponDraft({
                    ...couponDraft,
                    code: generateCouponCode(),
                  })
                }
                className="admin-btn-secondary py-2 px-2.5"
                title="Generate random coupon code"
              >
                <Sparkles size={14} />
              </button>
            </div>
            <label className="font-semibold text-[#3d3833]">
              Discount (%)
              <input
                type="number"
                min={1}
                max={100}
                value={couponDraft.discountPercentage}
                onChange={(e) =>
                  setCouponDraft({
                    ...couponDraft,
                    discountPercentage: Number(e.target.value),
                  })
                }
                className="admin-input mt-1"
              />
            </label>
            <label className="font-semibold text-[#3d3833]">
              Minimum Spend (₹)
              <input
                type="number"
                min={0}
                value={couponDraft.minimumSpend}
                onChange={(e) =>
                  setCouponDraft({
                    ...couponDraft,
                    minimumSpend: Number(e.target.value),
                  })
                }
                className="admin-input mt-1"
              />
            </label>
            <label className="font-semibold text-[#3d3833]">
              Description
              <input
                value={couponDraft.description}
                onChange={(e) =>
                  setCouponDraft({
                    ...couponDraft,
                    description: e.target.value,
                  })
                }
                className="admin-input mt-1"
              />
            </label>
          </div>
          <button type="submit" className="admin-btn-primary">
            <Plus size={14} /> Add coupon to draft
          </button>
        </form>
      </section>

      <section className="admin-card space-y-4">
        <h2 className="text-base font-bold text-[#141210]">
          Empty Cart Screen Copy
        </h2>
        <div className="grid md:grid-cols-3 gap-4 text-xs">
          <label className="font-semibold text-[#3d3833]">
            Title
            <input
              value={cart.emptyCartTitle}
              onChange={(e) =>
                onConfigChange({
                  cart: { ...cart, emptyCartTitle: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Button Text
            <input
              value={cart.emptyCartButtonText}
              onChange={(e) =>
                onConfigChange({
                  cart: { ...cart, emptyCartButtonText: e.target.value },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Subtitle
            <input
              value={cart.emptyCartSubtitle}
              onChange={(e) =>
                onConfigChange({
                  cart: { ...cart, emptyCartSubtitle: e.target.value },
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

interface PaymentsDeliveryTabProps {
  config: SiteConfigState;
  razorpayConfigured: boolean;
  isSaving: boolean;
  onConfigChange: (patch: Partial<SiteConfigState>) => void;
  onPublish: () => Promise<void>;
}

export function PaymentsDeliveryTab({
  config,
  razorpayConfigured,
  isSaving,
  onConfigChange,
  onPublish,
}: PaymentsDeliveryTabProps) {
  const cp = config.checkoutPayment;
  const area = cp.deliveryArea;

  return (
    <div className="space-y-5 mt-6">
      <section className="admin-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="admin-eyebrow">
              <span /> CHECKOUT &amp; DISPATCH
            </p>
            <h1 className="text-2xl font-bold text-[#141210] mt-1">
              Payments &amp; Delivery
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

        <div className="rounded-2xl border border-[#e4dcc9] bg-[#fbf7ee] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="admin-icon tone-purple">
              <CreditCard size={20} />
            </span>
            <div>
              <strong className="text-sm text-[#141210] block">
                Razorpay Payment Gateway
              </strong>
              <p className="text-xs text-[#4a4640]">
                Keys live in server environment variables (
                <code className="font-mono text-[11px] bg-[#ede4d2] text-[#141210] px-1 py-0.5 rounded">
                  RAZORPAY_KEY_ID
                </code>
                ,{" "}
                <code className="font-mono text-[11px] bg-[#ede4d2] text-[#141210] px-1 py-0.5 rounded">
                  RAZORPAY_KEY_SECRET
                </code>
                ,{" "}
                <code className="font-mono text-[11px] bg-[#ede4d2] text-[#141210] px-1 py-0.5 rounded">
                  RAZORPAY_WEBHOOK_SECRET
                </code>
                ). Secrets are never exposed in the browser.
              </p>
            </div>
          </div>
          <span
            className={`admin-badge ${
              razorpayConfigured ? "tone-green" : "tone-amber"
            }`}
          >
            <ShieldCheck size={13} />
            {razorpayConfigured ? "Keys Configured" : "COD Only (Keys Unset)"}
          </span>
        </div>

        <div className="space-y-2.5">
          <h2 className="text-sm font-bold text-[#141210]">Payment Methods</h2>
          {cp.paymentMethods.map((pm) => (
            <label
              key={pm.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#e4dcc9] p-3.5 text-xs"
            >
              <div>
                <strong className="text-[#141210] block">{pm.name}</strong>
                <span className="text-[#4a4640]">{pm.subtitle}</span>
              </div>
              <input
                type="checkbox"
                checked={pm.enabled}
                onChange={(e) =>
                  onConfigChange({
                    checkoutPayment: {
                      ...cp,
                      paymentMethods: cp.paymentMethods.map((item) =>
                        item.id === pm.id
                          ? { ...item, enabled: e.target.checked }
                          : item
                      ),
                    },
                  })
                }
              />
            </label>
          ))}
        </div>
      </section>

      <section className="admin-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#141210]">
              Guntur Delivery Area &amp; Charges
            </h2>
            <p className="text-xs text-[#4a4640]">
              Free local delivery within Guntur and 10 km of your warehouse pin.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onConfigChange({
                checkoutPayment: {
                  ...cp,
                  deliveryArea: { ...DEFAULT_GORANTLA_AREA },
                },
              })
            }
            className="admin-btn-secondary"
          >
            <RotateCcw size={13} /> Reset to Gorantla warehouse
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4 text-xs">
          <label className="font-semibold text-[#3d3833]">
            Pricing Mode
            <select
              value={area.pricingMode}
              onChange={(e) =>
                onConfigChange({
                  checkoutPayment: {
                    ...cp,
                    deliveryArea: {
                      ...area,
                      pricingMode: e.target.value as "fixed" | "per-km",
                    },
                  },
                })
              }
              className="admin-input mt-1"
            >
              <option value="per-km">Based on kilometres (per km)</option>
              <option value="fixed">Fixed amount per delivery</option>
            </select>
          </label>
          {area.pricingMode === "fixed" ? (
            <label className="font-semibold text-[#3d3833]">
              Fixed Delivery Charge (₹)
              <input
                type="number"
                min={0}
                value={area.fixedAmount ?? ""}
                onChange={(e) =>
                  onConfigChange({
                    checkoutPayment: {
                      ...cp,
                      deliveryArea: {
                        ...area,
                        fixedAmount: e.target.value
                          ? Number(e.target.value)
                          : null,
                      },
                    },
                  })
                }
                placeholder="e.g. 40"
                className="admin-input mt-1"
              />
            </label>
          ) : (
            <label className="font-semibold text-[#3d3833]">
              Charge per km beyond 10 km (₹)
              <input
                type="number"
                min={0}
                value={area.perKmRate ?? ""}
                onChange={(e) =>
                  onConfigChange({
                    checkoutPayment: {
                      ...cp,
                      deliveryArea: {
                        ...area,
                        perKmRate: e.target.value
                          ? Number(e.target.value)
                          : null,
                      },
                    },
                  })
                }
                placeholder="e.g. 8"
                className="admin-input mt-1"
              />
            </label>
          )}

          <label className="font-semibold text-[#3d3833] md:col-span-2">
            Warehouse / Dispatch Location Name
            <input
              value={area.hubName}
              onChange={(e) =>
                onConfigChange({
                  checkoutPayment: {
                    ...cp,
                    deliveryArea: { ...area, hubName: e.target.value },
                  },
                })
              }
              className="admin-input mt-1"
            />
          </label>

          <label className="font-semibold text-[#3d3833]">
            Warehouse Latitude
            <input
              type="number"
              step="any"
              value={area.hubLatitude}
              onChange={(e) =>
                onConfigChange({
                  checkoutPayment: {
                    ...cp,
                    deliveryArea: {
                      ...area,
                      hubLatitude: Number(e.target.value),
                    },
                  },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Warehouse Longitude
            <input
              type="number"
              step="any"
              value={area.hubLongitude}
              onChange={(e) =>
                onConfigChange({
                  checkoutPayment: {
                    ...cp,
                    deliveryArea: {
                      ...area,
                      hubLongitude: Number(e.target.value),
                    },
                  },
                })
              }
              className="admin-input mt-1"
            />
          </label>
        </div>

        <a
          href={`https://www.google.com/maps?q=${area.hubLatitude},${area.hubLongitude}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4f1891] hover:underline"
        >
          <MapPin size={13} /> Review warehouse pin on Google Maps{" "}
          <ExternalLink size={12} />
        </a>
      </section>

      <section className="admin-card space-y-4">
        <h2 className="text-base font-bold text-[#141210]">
          Delivery Instructions &amp; Slot Copy
        </h2>
        <div className="grid md:grid-cols-2 gap-4 text-xs">
          <label className="font-semibold text-[#3d3833]">
            Scheduled Slot Label
            <input
              value={cp.scheduledSlotLabel}
              onChange={(e) =>
                onConfigChange({
                  checkoutPayment: {
                    ...cp,
                    scheduledSlotLabel: e.target.value,
                  },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Scheduled Slot Description
            <input
              value={cp.scheduledSlotSublabel}
              onChange={(e) =>
                onConfigChange({
                  checkoutPayment: {
                    ...cp,
                    scheduledSlotSublabel: e.target.value,
                  },
                })
              }
              className="admin-input mt-1"
            />
          </label>
        </div>
        <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
          {cp.deliveryInstructions.map((inst) => (
            <label
              key={inst.id}
              className="flex items-center justify-between rounded-xl border border-[#e4dcc9] px-3.5 py-2.5"
            >
              <span className="font-semibold text-[#3d3833]">
                {inst.icon} {inst.label}
              </span>
              <input
                type="checkbox"
                checked={inst.enabled}
                onChange={(e) =>
                  onConfigChange({
                    checkoutPayment: {
                      ...cp,
                      deliveryInstructions: cp.deliveryInstructions.map((d) =>
                        d.id === inst.id
                          ? { ...d, enabled: e.target.checked }
                          : d
                      ),
                    },
                  })
                }
              />
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}
