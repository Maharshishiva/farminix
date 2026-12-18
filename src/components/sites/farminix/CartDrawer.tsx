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
    <div className="fixed inset-0 z-[60] overflow-hidden select-none">
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity animate-in fade-in"
      />
      <div className="fixed inset-y-0 right-0 max-w-full flex">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="store-cart-title"
          className="store-cart-panel w-screen max-w-full sm:max-w-md bg-white shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300"
        >
          <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2">
              <img
                src={SITE_HEADER_CONFIG.logoUrl}
                alt="Farminix Logo"
                className="h-6 sm:h-7 w-auto object-contain"
              />
              <span className="h-4 w-px bg-gray-300" />
              <h2
                id="store-cart-title"
                className="text-sm sm:text-base font-bold text-gray-900"
              >
                Your Cart
              </h2>
              <span className="bg-emerald-100 text-[#15803D] text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full">
                {totalCartCount} Items
              </span>
            </div>
            <button
              type="button"
              aria-label="Close shopping cart"
              onClick={() => setIsCartOpen(false)}
              className="w-8 h-8 rounded-full bg-white hover:bg-gray-100 flex items-center justify-center text-gray-500 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <div className="w-24 h-24 rounded-3xl bg-purple-50 flex items-center justify-center p-4 mb-4 border border-purple-100 shadow-xs">
                  <img
                    src={SITE_HEADER_CONFIG.logoUrl}
                    alt="Farminix"
                    className="w-full h-full object-contain"
                  />
                </div>
                <h3 className="text-base font-bold text-gray-900">
                  {CART_CONFIG.emptyCartTitle}
                </h3>
                <p className="text-xs text-gray-500 mt-1 max-w-xs">
                  {CART_CONFIG.emptyCartSubtitle}
                </p>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="mt-6 px-6 py-2.5 bg-[#15803D] text-white text-xs font-bold rounded-xl shadow-md hover:bg-green-800 transition-colors"
                >
                  {CART_CONFIG.emptyCartButtonText}
                </button>
              </div>
            ) : (
              <>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center gap-3">
                  <div className="text-lg">⚡</div>
                  <div className="text-xs">
                    <span className="font-bold text-amber-900">
                      Local &amp; outstation delivery{" "}
                    </span>
                    <span className="text-amber-800">
                      Free for Guntur addresses within 10 km of our warehouse.
                      Other delivery charges are calculated at checkout.
                    </span>
                  </div>
                </div>

                {cart.map((item) => (
                  <div
                    key={`${item.product.id}-${item.selectedWeight}`}
                    className="flex items-center justify-between gap-3 p-3 bg-slate-50/80 rounded-2xl border border-gray-100"
                  >
                    <div className="w-14 h-14 bg-white rounded-xl p-1 border border-gray-100 flex items-center justify-center shrink-0">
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
                      <h4 className="text-xs font-bold text-gray-900 truncate">
                        {item.product.name}
                      </h4>
                      <div className="text-[11px] text-gray-500 mt-0.5">
                        {item.selectedWeight}
                      </div>
                      <div className="text-xs font-extrabold text-[#7C3AED] mt-1">
                        ₹{item.product.price * item.quantity}
                        {item.product.oldPrice > item.product.price && (
                          <span className="text-[10px] text-gray-400 font-normal line-through ml-1.5">
                            ₹{item.product.oldPrice * item.quantity}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="bg-[#7C3AED] text-white rounded-lg flex items-center gap-1 px-1.5 sm:px-2 py-1 font-bold text-xs">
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
                          className="hover:text-purple-200 transition-colors cursor-pointer"
                        >
                          <Minus className="w-3 h-3 stroke-[3]" />
                        </button>
                        <span className="w-3.5 text-center">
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
                          className="hover:text-purple-200 transition-colors cursor-pointer"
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
                        className="w-7 h-7 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                {CART_CONFIG.couponsEnabled && (
                  <div className="pt-2">
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <div className="relative flex-1 min-w-0">
                        <Tag className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="ENTER COUPON CODE"
                          aria-label="Coupon code"
                          className="w-full h-10 pl-9 pr-3 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-800 placeholder:text-gray-400 focus:border-[#7C3AED] outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 h-10 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold rounded-xl transition-colors shrink-0 cursor-pointer"
                      >
                        Apply
                      </button>
                    </form>

                    {couponStatus && (
                      <div
                        className={`text-[11px] font-semibold mt-1.5 ${
                          couponStatus.isError
                            ? "text-red-600"
                            : "text-purple-700"
                        }`}
                      >
                        {couponStatus.text}
                      </div>
                    )}

                    {appliedCoupon && !couponStatus && (
                      <div className="text-[11px] font-semibold text-purple-700 mt-1 flex items-center justify-between gap-2">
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
                          className="underline text-xs"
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
            <div className="p-4 border-t border-gray-100 bg-slate-50 space-y-3">
              <div className="space-y-1.5 text-xs text-gray-600">
                <div className="flex justify-between items-center">
                  <span>Item Subtotal</span>
                  <span className="font-semibold text-gray-900">
                    ₹{cartSubtotal}
                  </span>
                </div>
                {cartDiscount > 0 && (
                  <div className="flex justify-between items-center text-purple-700 font-semibold">
                    <span>Coupon Discount ({appliedCoupon})</span>
                    <span>-₹{cartDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span>Delivery Charge</span>
                  <span className="font-bold text-[#7C3AED]">
                    Calculated at checkout
                  </span>
                </div>
                <div className="pt-2 border-t border-gray-200 flex justify-between items-center text-sm font-extrabold text-gray-900">
                  <span>Items Total</span>
                  <span className="text-[#7C3AED]">₹{cartTotal}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={beginCheckout}
                className="w-full h-12 bg-[#7C3AED] hover:bg-purple-800 text-white text-sm font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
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
