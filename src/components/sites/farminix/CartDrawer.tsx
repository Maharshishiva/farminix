"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { SITE_HEADER_CONFIG } from "@/lib/farminix/data";
import { computePackPricing, getCategoryFallbackImage } from "@/lib/farminix/utils";
import { FallbackImage } from "./FallbackImage";
import { useStore } from "./StoreContext";

export function CartDrawer() {
  const {
    cart,
    cartConfig,
    siteConfig,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    cartSubtotal,
    cartDiscount,
    cartTotal,
    totalCartCount,
    beginCheckout,
  } = useStore();

  const [couponInput, setCouponInput] = useState("");
  const [couponStatus, setCouponStatus] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);
  const [nowMs] = useState(() => Date.now());

  if (!isCartOpen) return null;

  const matchedCoupon = cartConfig.coupons.find(
    (c) =>
      c.enabled &&
      c.code.toUpperCase() === appliedCoupon.toUpperCase() &&
      (!c.expiresAt || Date.parse(c.expiresAt) > nowMs)
  );

  const handleApplyCoupon = (e: FormEvent) => {
    e.preventDefault();
    const result = applyCouponCode(couponInput);
    setCouponStatus({ text: result.message, isError: !result.ok });
    if (result.ok) {
      setCouponInput("");
    }
  };

  return (
    <div className="fixed inset-0 z-[80] overflow-hidden select-none">
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-[#141210]/55 backdrop-blur-[3px] transition-opacity animate-in fade-in"
      />
      <div className="fixed inset-y-0 right-0 max-w-full flex h-dvh">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="store-cart-title"
          className="store-cart-panel w-screen max-w-full sm:max-w-[430px] h-full max-h-dvh sm:rounded-l-3xl overflow-hidden shadow-2xl flex flex-col animate-in slide-in-from-right duration-300"
        >
          {/* Zoff Drawer Header */}
          <div className="shrink-0 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#e4dcc9] flex items-center justify-between bg-[#f5efe4]">
            <div className="flex items-center gap-3">
              <Image
                src={SITE_HEADER_CONFIG.logoUrl}
                alt="Farminix Logo"
                width={1141}
                height={325}
                className="h-6 w-auto object-contain"
              />
              <span className="h-4 w-px bg-[#141210]/15" />
              <h2
                id="store-cart-title"
                className="text-lg font-bold tracking-tight text-[#141210]"
              >
                Your bag ({totalCartCount})
              </h2>
            </div>
            <button
              type="button"
              aria-label="Close shopping cart"
              onClick={() => setIsCartOpen(false)}
              className="zh-icon-btn"
            >
              <X size={19} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 pb-6 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <div className="w-20 h-20 rounded-2xl bg-[#ede4d2] flex items-center justify-center p-3 mb-5">
                  <Image
                    src={SITE_HEADER_CONFIG.logoUrl}
                    alt="Farminix"
                    width={1141}
                    height={325}
                    className="w-full h-full object-contain"
                  />
                </div>
                <h3 className="zoff-font-display text-3xl text-[#141210]">
                  A little empty. For now.
                </h3>
                <p className="zoff-font-serif italic text-xl text-[#4a4640] mt-2 max-w-xs">
                  {siteConfig.cart.emptyCartSubtitle}
                </p>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="zh-btn mt-6"
                >
                  {siteConfig.cart.emptyCartButtonText}
                </button>
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-[#f5efe4] border border-[#e4dcc9] p-3.5 text-xs text-[#3d3833] leading-relaxed">
                  <strong className="text-[#4f1891]">
                    Free Guntur delivery:{" "}
                  </strong>
                  Within 10 km of our Gorantla warehouse. Other charges are
                  calculated at checkout.
                </div>

                <div className="divide-y divide-[#141210]/10">
                  {cart.map((item) => {
                    const packPricing = computePackPricing(
                      item.product,
                      item.selectedWeight
                    );
                    return (
                    <div
                      key={`${item.product.id}-${item.selectedWeight}`}
                      className="flex items-start gap-4 py-4 first:pt-1"
                    >
                      <div className="w-[72px] h-[88px] bg-[#ede4d2] rounded-xl p-2 flex items-center justify-center shrink-0">
                        <FallbackImage
                          src={item.product.image}
                          fallbackSrc={getCategoryFallbackImage(item.product.category)}
                          alt={item.product.name}
                          width={160}
                          height={180}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0 text-left">
                        <h4 className="text-[15px] font-semibold text-[#141210] leading-snug">
                          {item.product.name}
                        </h4>
                        <div className="zoff-font-mono text-[11px] text-[#4a4640] uppercase tracking-wider mt-1">
                          {item.selectedWeight}
                        </div>
                        <div className="text-[16px] font-bold text-[#141210] mt-1.5">
                          ₹{(packPricing.price * item.quantity).toLocaleString("en-IN")}
                          {packPricing.oldPrice &&
                            packPricing.oldPrice > packPricing.price && (
                              <span className="text-xs text-[#4a4640] font-normal line-through ml-2">
                                ₹{(packPricing.oldPrice * item.quantity).toLocaleString("en-IN")}
                              </span>
                            )}
                        </div>

                        <div className="flex items-center justify-between gap-3 mt-3">
                          <div className="inline-flex items-center border-[1.5px] border-[#141210]/20 rounded-full">
                            <button
                              type="button"
                              aria-label={`Decrease ${item.product.name} quantity`}
                              onClick={() =>
                                updateQuantity(
                                  item.product.id,
                                  -1,
                                  item.selectedWeight
                                )
                              }
                              className="w-10 h-10 grid place-items-center text-[#141210] hover:text-[#4f1891]"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-6 text-center zoff-font-mono text-sm font-medium">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase ${item.product.name} quantity`}
                              onClick={() =>
                                updateQuantity(
                                  item.product.id,
                                  1,
                                  item.selectedWeight
                                )
                              }
                              className="w-10 h-10 grid place-items-center text-[#141210] hover:text-[#4f1891]"
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          <button
                            type="button"
                            aria-label={`Remove ${item.product.name} from cart`}
                            onClick={() =>
                              removeFromCart(
                                item.product.id,
                                item.selectedWeight
                              )
                            }
                            className="inline-flex items-center gap-1 zoff-font-mono text-[11px] uppercase tracking-wider text-[#4a4640] hover:text-[#c0261a] underline underline-offset-4"
                          >
                            <Trash2 size={13} />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                    );
                  })}
                </div>

                {cartConfig.couponsEnabled && (
                  <div className="pt-2">
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <div className="relative flex-1 min-w-0">
                        <Tag className="absolute left-3.5 top-3.5 w-4 h-4 text-[#4a4640]" />
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="Coupon code (FARM10)"
                          aria-label="Coupon code"
                          className="w-full h-11 pl-10 pr-3 rounded-xl border-[1.5px] border-[#141210]/20 bg-white zoff-font-mono text-xs font-medium text-[#141210] placeholder:text-[#6b645c] outline-none focus:border-[#141210]"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 h-11 bg-[#4f1891] hover:bg-[#370f6b] text-[#fff9dc] text-sm font-semibold rounded-xl transition-colors shrink-0"
                      >
                        Apply
                      </button>
                    </form>

                    {couponStatus && (
                      <div
                        className={`text-xs font-medium mt-2 ${
                          couponStatus.isError
                            ? "text-[#c0261a]"
                            : "text-[#1e8a4c]"
                        }`}
                      >
                        {couponStatus.text}
                      </div>
                    )}

                    {appliedCoupon && !couponStatus && (
                      <div className="text-xs font-medium text-[#1e8a4c] mt-2 flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5">
                          <ShieldCheck size={14} />
                          {appliedCoupon} active (
                          {matchedCoupon
                            ? `${matchedCoupon.discountPercentage}% off`
                            : "Unavailable"}
                          )
                        </span>
                        <button
                          type="button"
                          onClick={removeCoupon}
                          className="underline text-[#141210]"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer Summary */}
          {cart.length > 0 && (
            <div className="shrink-0 p-4 sm:p-5 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[#e4dcc9] bg-[#f5efe4] space-y-3">
              <div className="space-y-1.5 text-sm text-[#3d3833]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#141210]">
                    ₹{cartSubtotal.toLocaleString("en-IN")}
                  </span>
                </div>
                {cartDiscount > 0 && (
                  <div className="flex justify-between text-[#1e8a4c] font-semibold">
                    <span>Discount ({appliedCoupon})</span>
                    <span>-₹{cartDiscount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery</span>
                  <span className="text-[#4a4640]">Calculated at checkout</span>
                </div>
                <div className="pt-2.5 border-t border-[#141210]/12 flex justify-between items-baseline text-lg font-bold text-[#141210]">
                  <span>Total</span>
                  <span>₹{cartTotal.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={beginCheckout}
                className="zh-btn w-full justify-center"
              >
                <span>Proceed to checkout</span>
                <ArrowRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
