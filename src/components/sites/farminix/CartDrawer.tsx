"use client";

import { FormEvent, useState } from "react";
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { CART_CONFIG, SITE_HEADER_CONFIG } from "@/lib/farminix/data";
import { getCategoryFallbackImage } from "@/lib/farminix/utils";
import { useStore } from "./StoreContext";

export function CartDrawer() {
  const {
    cart,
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

  if (!isCartOpen) return null;

  const matchedCoupon = CART_CONFIG.coupons.find(
    (c) => c.enabled && c.code.toUpperCase() === appliedCoupon.toUpperCase()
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
    <div className="fixed inset-0 z-[70] overflow-hidden select-none">
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-[#111111]/60 backdrop-blur-xs transition-opacity animate-in fade-in"
      />
      <div className="fixed inset-y-0 right-0 max-w-full flex">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="store-cart-title"
          className="store-cart-panel w-screen max-w-full sm:max-w-md shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300"
        >
          <div className="p-4 border-b-[1.5px] border-[#1a0d2e] flex items-center justify-between bg-[#ffd426]">
            <div className="flex items-center gap-2.5">
              <img
                src={SITE_HEADER_CONFIG.logoUrl}
                alt="Farminix Logo"
                className="h-6 sm:h-7 w-auto object-contain"
              />
              <span className="h-4 w-px bg-[#1a0d2e]/25" />
              <h2
                id="store-cart-title"
                className="zoff-font-display text-base sm:text-lg font-extrabold text-[#1a0d2e]"
              >
                Your Cart
              </h2>
              <span className="zoff-font-mono bg-[#240c42] text-[#ffd426] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                {totalCartCount} {totalCartCount === 1 ? "Item" : "Items"}
              </span>
            </div>
            <button
              type="button"
              aria-label="Close shopping cart"
              onClick={() => setIsCartOpen(false)}
              className="w-9 h-9 rounded-full bg-white border-[1.5px] border-[#111111] hover:bg-[#faf5eb] flex items-center justify-center text-[#111111] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <div className="w-24 h-24 rounded-3xl bg-white flex items-center justify-center p-4 mb-4 border-[1.5px] border-[#111111] shadow-[3px_3px_0_#111111]">
                  <img
                    src={SITE_HEADER_CONFIG.logoUrl}
                    alt="Farminix"
                    className="w-full h-full object-contain"
                  />
                </div>
                <h3 className="zoff-font-display text-xl font-extrabold text-[#111111]">
                  {CART_CONFIG.emptyCartTitle}
                </h3>
                <p className="text-xs text-[#65594e] mt-1.5 max-w-xs">
                  {CART_CONFIG.emptyCartSubtitle}
                </p>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="store-button mt-6"
                >
                  {CART_CONFIG.emptyCartButtonText}
                </button>
              </div>
            ) : (
              <>
                <div className="bg-[#dff1dc] border-[1.5px] border-[#111111] rounded-xl p-3 flex items-center gap-3">
                  <div className="text-lg">⚡</div>
                  <div className="text-xs text-[#111111]">
                    <span className="font-extrabold">
                      Local &amp; outstation delivery:{" "}
                    </span>
                    <span>
                      Free for Guntur addresses within 10 km of our warehouse.
                      Other delivery charges are calculated at checkout.
                    </span>
                  </div>
                </div>

                {cart.map((item) => (
                  <div
                    key={`${item.product.id}-${item.selectedWeight}`}
                    className="flex items-center justify-between gap-3 p-3 bg-white rounded-2xl border-[1.5px] border-[#111111] shadow-[2px_2px_0_#111111]"
                  >
                    <div className="w-14 h-14 bg-[#f3ece0] rounded-xl p-1 border border-[#111111]/15 flex items-center justify-center shrink-0">
                      <img
                        src={
                          item.product.image ||
                          getCategoryFallbackImage(item.product.category)
                        }
                        alt={item.product.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <h4 className="text-xs font-extrabold text-[#111111] truncate">
                        {item.product.name}
                      </h4>
                      <div className="zoff-font-mono text-[11px] text-[#65594e] mt-0.5 uppercase">
                        {item.selectedWeight}
                      </div>
                      <div className="text-sm font-black text-[#4f1891] mt-1">
                        ₹{item.product.price * item.quantity}
                        {item.product.oldPrice > item.product.price && (
                          <span className="text-[11px] text-[#7c7166] font-normal line-through ml-1.5">
                            ₹{item.product.oldPrice * item.quantity}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="bg-[#4f1891] border-[1.5px] border-[#1a0d2e] text-white rounded-xl flex items-center gap-1.5 px-2 py-1 font-bold text-xs shadow-[2px_2px_0_#1a0d2e]">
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
                          className="hover:opacity-75 transition-opacity cursor-pointer"
                        >
                          <Minus className="w-3 h-3 stroke-[3]" />
                        </button>
                        <span className="w-4 text-center">{item.quantity}</span>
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
                          className="hover:opacity-75 transition-opacity cursor-pointer"
                        >
                          <Plus className="w-3 h-3 stroke-[3]" />
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.product.name} from cart`}
                        onClick={() =>
                          removeFromCart(item.product.id, item.selectedWeight)
                        }
                        className="w-8 h-8 rounded-lg hover:bg-red-50 text-[#65594e] hover:text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}

                {CART_CONFIG.couponsEnabled && (
                  <div className="pt-2">
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <div className="relative flex-1 min-w-0">
                        <Tag className="absolute left-3 top-3 w-4 h-4 text-[#65594e]" />
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="ENTER COUPON CODE"
                          aria-label="Coupon code"
                          className="w-full h-10 pl-9 pr-3 rounded-xl border-[1.5px] border-[#111111] bg-white zoff-font-mono text-xs font-bold text-[#111111] placeholder:text-[#8c7e70] outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 h-10 bg-[#ffd426] hover:bg-[#f5c400] border-[1.5px] border-[#1a0d2e] shadow-[2px_2px_0_#1a0d2e] text-[#1a0d2e] text-xs font-extrabold rounded-xl transition-colors shrink-0 cursor-pointer"
                      >
                        Apply
                      </button>
                    </form>

                    {couponStatus && (
                      <div
                        className={`text-[11px] font-bold mt-2 ${
                          couponStatus.isError
                            ? "text-red-700"
                            : "text-[#166534]"
                        }`}
                      >
                        {couponStatus.text}
                      </div>
                    )}

                    {appliedCoupon && !couponStatus && (
                      <div className="text-[11px] font-bold text-[#166534] mt-2 flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Coupon {appliedCoupon} active (
                          {matchedCoupon
                            ? `${matchedCoupon.discountPercentage}% OFF`
                            : "Unavailable"}
                          )
                        </span>
                        <button
                          type="button"
                          onClick={removeCoupon}
                          className="underline text-xs text-[#111111]"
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

          {cart.length > 0 && (
            <div className="p-4 border-t-[1.5px] border-[#111111] bg-white space-y-3">
              <div className="space-y-1.5 text-xs text-[#2c241e]">
                <div className="flex justify-between items-center">
                  <span>Item Subtotal</span>
                  <span className="font-bold text-[#111111]">
                    ₹{cartSubtotal}
                  </span>
                </div>
                {cartDiscount > 0 && (
                  <div className="flex justify-between items-center text-[#166534] font-bold">
                    <span>Coupon Discount ({appliedCoupon})</span>
                    <span>-₹{cartDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span>Delivery Charge</span>
                  <span className="font-bold text-[#4f1891]">
                    Calculated at checkout
                  </span>
                </div>
                <div className="pt-2 border-t border-[#1a0d2e]/15 flex justify-between items-center text-sm font-black text-[#1a0d2e]">
                  <span>Items Total</span>
                  <span className="text-base text-[#4f1891]">₹{cartTotal}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={beginCheckout}
                className="store-button w-full"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
