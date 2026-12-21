"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Landmark,
  Loader2,
  Lock,
  MapPin,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
  Truck,
} from "lucide-react";
import type { OrderItem } from "@/types/farminix";
import { customerApi } from "@/lib/farminix/customerApi";
import { computePackPricing, formatInr } from "@/lib/farminix/utils";
import { FallbackImage } from "./FallbackImage";
import { useStore } from "./StoreContext";

function createOrderRequestId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

interface RazorpayWindow extends Window {
  Razorpay?: new (options: Record<string, unknown>) => {
    open: () => void;
    on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
  };
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if ((window as RazorpayWindow).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutView() {
  const router = useRouter();
  const {
    user,
    authReady,
    openAuthModal,
    cart,
    cartConfig,
    siteConfig,
    appliedCoupon,
    cartSubtotal,
    cartDiscount,
    addresses,
    saveAddress,
    deleteAddress,
    setDefaultAddress,
    placeOrder,
  } = useStore();

  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [addressDraft, setAddressDraft] = useState({
    name: "",
    phone: "",
    street: "",
    city: "Guntur",
    state: "Andhra Pradesh",
    pincode: "522034",
  });
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [selectedInstructions, setSelectedInstructions] = useState<string[]>([]);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderItem | null>(null);
  const [orderRequestId, setOrderRequestId] = useState(() =>
    createOrderRequestId()
  );
  const [busy, setBusy] = useState(false);
  const [addressBusy, setAddressBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [razorpayConfigured, setRazorpayConfigured] = useState<boolean | null>(
    null
  );

  useEffect(() => {
    if (!authReady || !user || cart.length === 0) return;
    const controller = new AbortController();
    let active = true;
    customerApi<{ isConfigured: boolean }>("/api/payment/razorpay-key", {
      signal: controller.signal,
    })
      .then((res) => {
        if (active) setRazorpayConfigured(res.isConfigured);
      })
      .catch(() => {
        if (active) setRazorpayConfigured(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [authReady, user, cart.length]);

  useEffect(() => {
    if (confirmedOrder) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [confirmedOrder]);

  if (confirmedOrder) {
    return (
      <div className="store-order-confirmation w-full min-h-[75vh] flex flex-col items-center justify-center p-4 sm:p-6 text-center bg-[#fbf7ee]">
        <div className="max-w-md w-full bg-white p-6 sm:p-8 rounded-3xl border border-[#e4dcc9] shadow-[0_18px_40px_-28px_rgba(20,18,16,0.25)] space-y-6">
          <div className="w-20 h-20 bg-[#dff1dc] border border-[#e4dcc9] rounded-full flex items-center justify-center mx-auto text-[#1e8a4c]">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div className="space-y-1.5">
            <span className="zoff-font-mono text-[10px] font-bold uppercase tracking-widest bg-[#ffdf23] border border-[#141210] px-3 py-1 rounded-full">
              Order Confirmed
            </span>
            <h1 className="zoff-font-display text-3xl font-extrabold text-[#141210] pt-2">
              Thank You for Your Order!
            </h1>
            <p className="text-xs text-[#4a4640] font-semibold">
              Order ID:{" "}
              <span className="zoff-font-mono text-[#4f1891] font-bold">
                {confirmedOrder.id}
              </span>
            </p>
          </div>

          <div className="p-4 bg-[#fbf7ee] rounded-2xl border border-[#e4dcc9] text-left space-y-2 text-xs">
            <div className="flex justify-between border-b border-dashed border-[#141210]/15 pb-2">
              <span className="text-[#4a4640]">Items:</span>
              <span className="font-bold text-[#141210]">
                {confirmedOrder.items.length} Item(s)
              </span>
            </div>
            <div className="flex justify-between border-b border-dashed border-[#141210]/15 pb-2">
              <span className="text-[#4a4640]">Grand Total:</span>
              <span className="font-black text-[#4f1891] text-sm">
                ₹{confirmedOrder.finalAmount}
              </span>
            </div>
            <div className="flex justify-between border-b border-dashed border-[#141210]/15 pb-2">
              <span className="text-[#4a4640]">Payment Status:</span>
              <span className="font-bold text-[#141210] break-words">
                {confirmedOrder.paymentMethod}
              </span>
            </div>
            <div className="flex justify-between items-start gap-4">
              <span className="text-[#4a4640] shrink-0">Deliver To:</span>
              <span className="font-bold text-[#141210] text-right">
                {confirmedOrder.deliveryAddress.street},{" "}
                {confirmedOrder.deliveryAddress.city}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="store-button w-full"
            onClick={() => router.push("/orders")}
          >
            View Order History
          </button>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="zoff-btn-yellow w-full"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  if (!authReady) {
    return (
      <div className="store-container py-20 text-center space-y-3">
        <Loader2 className="mx-auto animate-spin text-[#4f1891]" size={30} />
        <p className="text-sm text-[#4a4640]">Checking your account session…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="store-container py-16 text-center space-y-5">
        <Lock className="mx-auto text-[#4f1891]" size={35} />
        <h1 className="zoff-font-display text-3xl font-extrabold">
          Log in to place your order
        </h1>
        <p className="text-[#4a4640] max-w-md mx-auto text-sm">
          Use your email and password to continue. New to Farminix? Create an
          account in the pop-up.
        </p>
        <button
          type="button"
          className="store-button mx-auto cursor-pointer"
          onClick={() => openAuthModal("checkout")}
        >
          Log in / Create account
        </button>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="w-full min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-[#ffdf23] border border-[#e4dcc9] rounded-full flex items-center justify-center mb-4 text-3xl shadow-[0_10px_24px_-20px_rgba(20,18,16,0.2)]">
          🛒
        </div>
        <h1 className="zoff-font-display text-3xl font-extrabold text-[#141210]">
          Your cart is empty
        </h1>
        <p className="text-sm text-[#4a4640] mt-2">
          Add Farminix staples to your cart before proceeding to checkout.
        </p>
        <button
          type="button"
          className="store-button mt-6 cursor-pointer"
          onClick={() => router.push("/products")}
        >
          Browse Products
        </button>
      </div>
    );
  }

  const enabledPaymentMethods = (siteConfig.checkoutPayment.paymentMethods || []).filter(
    (m) => m.enabled
  );
  const paymentOptions =
    enabledPaymentMethods.length > 0
      ? enabledPaymentMethods
      : [
          {
            id: "cod",
            name: "Cash on Delivery (COD)",
            subtitle: "Pay in cash or UPI when your bag arrives",
            icon: "Banknote",
            enabled: true,
          },
          {
            id: "online",
            name: "Instant Online Payment",
            subtitle: "UPI Apps, Credit/Debit Cards, Net Banking",
            icon: "ShieldCheck",
            enabled: true,
          },
        ];
  const activePaymentMethod = paymentOptions.some(
    (m) => m.id.toLowerCase() === paymentMethod.toLowerCase()
  )
    ? paymentMethod
    : paymentOptions[0].id;
  const isCodSelected = activePaymentMethod.toLowerCase() === "cod";

  const enabledInstructions = (
    siteConfig.checkoutPayment.deliveryInstructions || []
  ).filter((inst) => inst.enabled);
  const slotWithInstructions =
    selectedInstructions.length > 0
      ? `${siteConfig.checkoutPayment.scheduledSlotLabel} (${selectedInstructions.join(", ")})`.slice(
          0,
          100
        )
      : siteConfig.checkoutPayment.scheduledSlotLabel;

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) ||
    addresses.find((a) => a.isDefault) ||
    addresses[0] ||
    null;
  const deliveryFee =
    cartSubtotal >= cartConfig.freeDeliveryThreshold
      ? 0
      : cartConfig.deliveryFee;
  const handlingFee = cartConfig.handlingFee;
  const finalTotal = Math.max(
    0,
    cartSubtotal - cartDiscount + deliveryFee + handlingFee
  );

  const handleSaveAddress = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setAddressBusy(true);
    try {
      const created = await saveAddress(addressDraft);
      setSelectedAddressId(created.id);
      setShowNewAddressForm(false);
      setAddressDraft({
        name: "",
        phone: "",
        street: "",
        city: "Guntur",
        state: "Andhra Pradesh",
        pincode: "522034",
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to save your delivery address."
      );
    } finally {
      setAddressBusy(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    setErrorMsg("");
    setAddressBusy(true);
    try {
      await deleteAddress(id);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unable to remove address."
      );
    } finally {
      setAddressBusy(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    setErrorMsg("");
    setAddressBusy(true);
    try {
      await setDefaultAddress(id);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unable to update default address."
      );
    } finally {
      setAddressBusy(false);
    }
  };

  const handlePlaceOrder = async () => {
    setErrorMsg("");
    if (!selectedAddress) {
      setShowNewAddressForm(true);
      return;
    }

    if (!isCodSelected) {
      if (!razorpayConfigured) {
        setErrorMsg(
          "Online payments (Razorpay) are not configured on this server yet. Please select Cash on Delivery (COD) or configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET."
        );
        return;
      }

      setBusy(true);
      try {
        const loaded = await loadRazorpayScript();
        if (!loaded || !(window as RazorpayWindow).Razorpay) {
          throw new Error(
            "Unable to load Razorpay checkout. Please try again or choose COD."
          );
        }

        const rzpOrder = await customerApi<{
          order: { id: string; amount: number; currency: string };
          keyId: string;
        }>("/api/payment/create-order", {
          method: "POST",
          body: JSON.stringify({
            amount: finalTotal,
            currency: "INR",
            cart: cart.map((item) => ({
              productId: item.product.id,
              quantity: item.quantity,
              selectedWeight: item.selectedWeight,
            })),
            couponCode: appliedCoupon || undefined,
            address: selectedAddress,
          }),
        });

        const RazorpayCtor = (window as RazorpayWindow).Razorpay!;
        await new Promise<void>((resolve, reject) => {
          const instance = new RazorpayCtor({
            key: rzpOrder.keyId,
            amount: rzpOrder.order.amount,
            currency: rzpOrder.order.currency,
            name: siteConfig.checkoutPayment.razorpayMerchantName || "Farminix",
            description: "Farminix Grocery Order",
            order_id: rzpOrder.order.id,
            prefill: {
              name: selectedAddress.name,
              email: user.email,
              contact: selectedAddress.phone,
            },
            theme: {
              color: siteConfig.checkoutPayment.razorpayThemeColor || "#4f1891",
            },
            modal: {
              ondismiss: () => reject(new Error("Payment cancelled.")),
            },
            handler: async (response: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              try {
                const confirmed = await placeOrder({
                  requestId: orderRequestId,
                  address: selectedAddress,
                  payment: {
                    method: "RAZORPAY",
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                  },
                  deliverySlot: slotWithInstructions,
                  expectedAmount: finalTotal,
                });
                setConfirmedOrder(confirmed);
                setOrderRequestId(createOrderRequestId());
                resolve();
              } catch (err) {
                reject(err);
              }
            },
          });
          instance.on("payment.failed", (failure) => {
            reject(
              new Error(
                failure.error?.description || "Payment failed. Please retry."
              )
            );
          });
          instance.open();
        });
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Online payment failed. Your cart has been kept."
        );
      } finally {
        setBusy(false);
      }
      return;
    }

    setBusy(true);
    try {
      const order = await placeOrder({
        requestId: orderRequestId,
        address: selectedAddress,
        payment: { method: "COD" },
        deliverySlot: slotWithInstructions,
        expectedAmount: finalTotal,
      });
      setConfirmedOrder(order);
      setOrderRequestId(createOrderRequestId());
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to place your order. Please retry."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="checkout-page bg-[#fbf7ee] min-h-[75vh]">
      <div className="checkout-hero">
        <div className="store-container flex items-center justify-between gap-6">
          <div className="checkout-hero-copy">
            <nav className="checkout-breadcrumb">
              <button type="button" onClick={() => router.push("/")}>
                Home
              </button>
              <span>/</span>
              <span>Checkout</span>
            </nav>
            <h1>
              Complete Your <span>Order</span>
            </h1>
            <p className="text-sm text-[#f5efe4]/85 mt-1 max-w-xl">
              Fresh farm staples delivered directly from our Guntur warehouse to
              your family table.
            </p>
          </div>
          <Image
            className="hidden sm:block h-24 w-24 object-contain rounded-2xl bg-[#fbf7ee]/10 p-2 shrink-0"
            src="/sites/farminix/pack-rice-studio.webp"
            alt=""
            width={192}
            height={192}
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="checkout-shell store-container">
        {errorMsg && (
          <div className="customer-auth-error mb-6" role="alert">
            <p>{errorMsg}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)] gap-5 sm:gap-6 items-start">
          <div className="space-y-4 sm:space-y-5">
            <section
              className="rounded-3xl bg-white border border-[#e4dcc9] p-4 sm:p-6 shadow-[0_14px_30px_-24px_rgba(20,18,16,0.22)]"
              aria-labelledby="address-title"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-full bg-[#ffdf23] border border-[#e4dcc9] text-[#141210] font-black flex items-center justify-center">
                    1
                  </span>
                  <div>
                    <h2 id="address-title" className="text-lg font-extrabold">
                      Delivery Address
                    </h2>
                    <p className="text-xs text-[#4a4640]">
                      Choose where you want your order to be delivered.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewAddressForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141210] border border-[#e4dcc9] bg-[#ffdf23] px-3 py-2 rounded-xl cursor-pointer"
                >
                  <Plus size={16} />
                  Add New Address
                </button>
              </div>

              {showNewAddressForm && (
                <form
                  onSubmit={handleSaveAddress}
                  className="mb-5 p-4 rounded-2xl bg-[#fbf7ee] border border-[#e4dcc9] grid sm:grid-cols-2 gap-3 text-xs"
                >
                  <input
                    required
                    placeholder="Full Name"
                    value={addressDraft.name}
                    onChange={(e) =>
                      setAddressDraft((d) => ({ ...d, name: e.target.value }))
                    }
                    className="rounded-xl border border-[#e4dcc9] bg-white px-3 py-2.5 outline-none focus:border-[#4f1891]"
                  />
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    placeholder="10-digit Mobile Number"
                    value={addressDraft.phone}
                    onChange={(e) =>
                      setAddressDraft((d) => ({
                        ...d,
                        phone: e.target.value.replace(/\D/g, ""),
                      }))
                    }
                    className="rounded-xl border border-[#e4dcc9] bg-white px-3 py-2.5 outline-none focus:border-[#4f1891]"
                  />
                  <input
                    required
                    placeholder="House / Street / Landmark"
                    value={addressDraft.street}
                    onChange={(e) =>
                      setAddressDraft((d) => ({ ...d, street: e.target.value }))
                    }
                    className="sm:col-span-2 rounded-xl border border-[#e4dcc9] bg-white px-3 py-2.5 outline-none focus:border-[#4f1891]"
                  />
                  <input
                    required
                    placeholder="City"
                    value={addressDraft.city}
                    onChange={(e) =>
                      setAddressDraft((d) => ({ ...d, city: e.target.value }))
                    }
                    className="rounded-xl border border-[#e4dcc9] bg-white px-3 py-2.5 outline-none focus:border-[#4f1891]"
                  />
                  <input
                    required
                    placeholder="State"
                    value={addressDraft.state}
                    onChange={(e) =>
                      setAddressDraft((d) => ({ ...d, state: e.target.value }))
                    }
                    className="rounded-xl border border-[#e4dcc9] bg-white px-3 py-2.5 outline-none focus:border-[#4f1891]"
                  />
                  <input
                    required
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    placeholder="6-digit Pincode"
                    value={addressDraft.pincode}
                    onChange={(e) =>
                      setAddressDraft((d) => ({
                        ...d,
                        pincode: e.target.value.replace(/\D/g, ""),
                      }))
                    }
                    className="sm:col-span-2 rounded-xl border border-[#e4dcc9] bg-white px-3 py-2.5 outline-none focus:border-[#4f1891]"
                  />
                  <div className="sm:col-span-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowNewAddressForm(false)}
                      className="px-4 py-2 rounded-xl border border-[#141210]/30 bg-white font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={addressBusy}
                      className="px-4 py-2 rounded-xl bg-[#4f1891] border border-[#141210] text-white font-bold cursor-pointer disabled:opacity-60"
                    >
                      {addressBusy ? "Saving…" : "Save Address"}
                    </button>
                  </div>
                </form>
              )}

              {addresses.length === 0 ? (
                <div className="text-center py-6 space-y-2 border-[1.5px] border-dashed border-[#141210]/30 rounded-2xl">
                  <MapPin size={26} className="mx-auto text-[#4f1891]" />
                  <h3 className="font-bold text-sm">
                    Where should we deliver?
                  </h3>
                  <p className="text-xs text-[#4a4640]">
                    Add your delivery address to continue with your order.
                  </p>
                </div>
              ) : (
                <div className="space-y-3" role="radiogroup">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`p-3.5 sm:p-4 rounded-2xl border-[1.5px] flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-3 ${
                        selectedAddress?.id === addr.id
                          ? "border-[#4f1891] bg-[#ffdf23]/20"
                          : "border-[#141210]/20"
                      }`}
                    >
                      <label className="flex items-start gap-3 cursor-pointer flex-1 min-w-0">
                        <input
                          type="radio"
                          name="delivery-address"
                          checked={selectedAddress?.id === addr.id}
                          onChange={() => setSelectedAddressId(addr.id)}
                          className="mt-1"
                        />
                        <div className="text-xs space-y-1">
                          <div className="font-bold text-[#141210]">
                            {addr.name}{" "}
                            {addr.isDefault && (
                              <span className="ml-2 text-[10px] bg-[#4f1891] text-[#ffdf23] px-2 py-0.5 rounded-full">
                                Default
                              </span>
                            )}
                          </div>
                          <div className="text-[#3d3833]">
                            {addr.street}, {addr.city}, {addr.state} -{" "}
                            {addr.pincode}
                          </div>
                          <div className="text-[#4a4640]">{addr.phone}</div>
                        </div>
                      </label>
                      <div className="flex items-center gap-2 text-xs">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            disabled={addressBusy}
                            onClick={() => void handleSetDefault(addr.id)}
                            className="text-[#4f1891] font-bold underline cursor-pointer"
                          >
                            Make default
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={addressBusy}
                          aria-label={`Delete address for ${addr.name}`}
                          onClick={() => void handleDeleteAddress(addr.id)}
                          className="text-[#4a4640] hover:text-red-600 p-1 cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section
              className="rounded-3xl bg-white border border-[#e4dcc9] p-4 sm:p-6 shadow-[0_14px_30px_-24px_rgba(20,18,16,0.22)]"
              aria-labelledby="delivery-title"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="w-9 h-9 rounded-full bg-[#ffdf23] border border-[#e4dcc9] text-[#141210] font-black flex items-center justify-center">
                  2
                </span>
                <div>
                  <h2 id="delivery-title" className="text-lg font-extrabold">
                    Delivery
                  </h2>
                  <p className="text-xs text-[#4a4640]">
                    Delivery is available within and outside Guntur.
                  </p>
                </div>
              </div>
              <div className="p-4 rounded-2xl border border-[#e4dcc9] bg-[#dff1dc] flex items-center gap-3">
                <Truck className="text-[#1e8a4c]" size={22} />
                <div className="text-xs">
                  <strong className="block text-[#141210]">
                    {siteConfig.checkoutPayment.scheduledSlotLabel}
                  </strong>
                  <span className="text-[#3d3833]">
                    {siteConfig.checkoutPayment.scheduledSlotSublabel}
                  </span>
                </div>
              </div>
              {enabledInstructions.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#4a4640]">
                    Delivery instructions (optional)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {enabledInstructions.map((inst) => {
                      const active = selectedInstructions.includes(inst.label);
                      return (
                        <button
                          key={inst.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setSelectedInstructions((prev) =>
                              prev.includes(inst.label)
                                ? prev.filter((item) => item !== inst.label)
                                : [...prev, inst.label]
                            )
                          }
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? "border-[#4f1891] bg-[#4f1891] text-[#fff9dc]"
                              : "border-[#e4dcc9] bg-[#fbf7ee] text-[#141210] hover:border-[#4f1891]"
                          }`}
                        >
                          {inst.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            <section
              className="rounded-3xl bg-white border border-[#e4dcc9] p-4 sm:p-6 shadow-[0_14px_30px_-24px_rgba(20,18,16,0.22)]"
              aria-labelledby="payment-title"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-full bg-[#ffdf23] border border-[#e4dcc9] text-[#141210] font-black flex items-center justify-center">
                    3
                  </span>
                  <div>
                    <h2 id="payment-title" className="text-lg font-extrabold">
                      Payment Method
                    </h2>
                    <p className="text-xs text-[#4a4640]">
                      Choose a secure payment method to continue.
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#1e8a4c] font-bold">
                  <ShieldCheck size={15} />{" "}
                  {razorpayConfigured
                    ? "Secured by Razorpay"
                    : "Cash on Delivery available"}
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3" role="radiogroup">
                {paymentOptions.map((method) => {
                  const key = method.id.toLowerCase();
                  const isUnavailable = key !== "cod" && !razorpayConfigured;
                  const Icon =
                    key === "cod"
                      ? Banknote
                      : key === "upi"
                        ? Smartphone
                        : key === "card"
                          ? CreditCard
                          : key === "netbanking"
                            ? Landmark
                            : ShieldCheck;
                  const subtitle = isUnavailable
                    ? "Temporarily unavailable — please use Cash on Delivery"
                    : method.subtitle;
                  return (
                    <label
                      key={method.id}
                      aria-disabled={isUnavailable || undefined}
                      className={`p-4 rounded-2xl border-[1.5px] flex items-center gap-3 ${
                        isUnavailable
                          ? "border-[#141210]/15 bg-[#f5efe4]/60 opacity-65 cursor-not-allowed"
                          : activePaymentMethod.toLowerCase() === key
                            ? "border-[#4f1891] bg-[#ffdf23]/25 cursor-pointer"
                            : "border-[#141210]/20 cursor-pointer"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        disabled={isUnavailable}
                        checked={
                          !isUnavailable &&
                          activePaymentMethod.toLowerCase() === key
                        }
                        onChange={() => {
                          if (!isUnavailable) setPaymentMethod(method.id);
                        }}
                      />
                      <Icon size={20} className="text-[#4f1891] shrink-0" />
                      <div className="text-xs">
                        <strong className="block text-[#141210]">
                          {method.name}
                        </strong>
                        <span className="text-[#4a4640]">{subtitle}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>
          </div>

          <aside className="rounded-3xl bg-white border border-[#e4dcc9] p-4 sm:p-6 shadow-[0_16px_36px_-26px_rgba(20,18,16,0.24)] space-y-5 lg:sticky lg:top-28">
            <h2 className="zoff-font-display text-xl font-extrabold">
              Order Summary
            </h2>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {cart.map((item) => {
                const packPricing = computePackPricing(
                  item.product,
                  item.selectedWeight
                );
                return (
                <div
                  key={`${item.product.id}-${item.selectedWeight}`}
                  className="flex items-center gap-3 text-xs"
                >
                  <FallbackImage
                    src={item.product.image}
                    alt={item.product.name}
                    width={96}
                    height={112}
                    className="w-12 h-14 object-contain rounded-lg border border-[#141210]/15 bg-[#f5efe4] p-1"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-[#141210] truncate">
                      {item.product.name}
                    </div>
                    <div className="text-[#4a4640]">
                      {item.selectedWeight} × {item.quantity}
                    </div>
                  </div>
                  <strong className="text-[#141210]">
                    {formatInr(packPricing.price * item.quantity)}
                  </strong>
                </div>
                );
              })}
            </div>

            <div className="border-t border-dashed border-[#141210]/20 pt-4 space-y-2 text-xs">
              <div className="flex justify-between text-[#3d3833]">
                <span>Item Subtotal</span>
                <span>{formatInr(cartSubtotal)}</span>
              </div>
              {cartDiscount > 0 && (
                <div className="flex justify-between text-[#1e8a4c] font-bold">
                  <span>Discount</span>
                  <span>−{formatInr(cartDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#3d3833]">
                <span>Delivery</span>
                <span>{deliveryFee ? formatInr(deliveryFee) : "FREE"}</span>
              </div>
              <div className="flex justify-between text-[#3d3833]">
                <span>Handling &amp; packaging</span>
                <span>{formatInr(handlingFee)}</span>
              </div>
              <div className="border-t border-[#141210]/20 pt-3 flex justify-between items-center text-base font-black text-[#141210]">
                <span>Total</span>
                <span className="text-[#4f1891]">{formatInr(finalTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handlePlaceOrder()}
              disabled={!selectedAddress || busy}
              className="store-button w-full cursor-pointer"
            >
              {busy ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Processing order…
                </>
              ) : selectedAddress ? (
                `Place Order • ${formatInr(finalTotal)}`
              ) : (
                "Add a delivery address to place order"
              )}
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
