"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Landmark,
  Lock,
  MapPin,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
  Truck,
} from "lucide-react";
import type { OrderItem } from "@/types/farminix";
import { CART_CONFIG, CHECKOUT_CONFIG } from "@/lib/farminix/data";
import { formatInr } from "@/lib/farminix/utils";
import { useStore } from "./StoreContext";

export function CheckoutView() {
  const router = useRouter();
  const {
    user,
    openAuthModal,
    cart,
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
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [confirmedOrder, setConfirmedOrder] = useState<OrderItem | null>(null);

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

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) ||
    addresses.find((a) => a.isDefault) ||
    addresses[0] ||
    null;
  const deliveryFee = cartSubtotal >= CART_CONFIG.freeDeliveryThreshold ? 0 : 40;
  const handlingFee = CART_CONFIG.handlingFee;
  const finalTotal = Math.max(
    0,
    cartSubtotal - cartDiscount + deliveryFee + handlingFee
  );

  const handleSaveAddress = (e: FormEvent) => {
    e.preventDefault();
    const created = saveAddress(addressDraft);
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
  };

  const handlePlaceOrder = () => {
    if (!selectedAddress) {
      setShowNewAddressForm(true);
      return;
    }
    const labelMap: Record<string, string> = {
      UPI: "UPI / QR Payment",
      CARD: "Credit / Debit Card",
      NETBANKING: "Net Banking",
      COD: "Cash on Delivery (COD)",
    };
    const order = placeOrder({
      address: selectedAddress,
      paymentMethod: labelMap[paymentMethod] || paymentMethod,
      deliverySlot: CHECKOUT_CONFIG.scheduledSlotLabel,
      deliveryFee,
    });
    setConfirmedOrder(order);
  };

  return (
    <div className="checkout-page">
      <div className="checkout-shell">
        <div className="checkout-hero">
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
            <p className="text-sm text-[#3d3833] mt-1">
              Fresh farm staples delivered directly from our Guntur warehouse to
              your family table.
            </p>
          </div>
          <img
            className="checkout-hero-rice hidden sm:block"
            src="/sites/farminix/cat_rice.webp"
            alt=""
            aria-hidden="true"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)] gap-6 items-start">
          <div className="space-y-5">
            <section
              className="rounded-3xl bg-white border border-[#e4dcc9] p-6 shadow-[0_14px_30px_-24px_rgba(20,18,16,0.22)]"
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
                    className="rounded-xl border border-[#e4dcc9]/30 bg-white px-3 py-2.5 outline-none focus:border-[#141210]"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Mobile Number"
                    value={addressDraft.phone}
                    onChange={(e) =>
                      setAddressDraft((d) => ({ ...d, phone: e.target.value }))
                    }
                    className="rounded-xl border border-[#e4dcc9]/30 bg-white px-3 py-2.5 outline-none focus:border-[#141210]"
                  />
                  <input
                    required
                    placeholder="House / Street / Landmark"
                    value={addressDraft.street}
                    onChange={(e) =>
                      setAddressDraft((d) => ({ ...d, street: e.target.value }))
                    }
                    className="sm:col-span-2 rounded-xl border border-[#e4dcc9]/30 bg-white px-3 py-2.5 outline-none focus:border-[#141210]"
                  />
                  <input
                    required
                    placeholder="City"
                    value={addressDraft.city}
                    onChange={(e) =>
                      setAddressDraft((d) => ({ ...d, city: e.target.value }))
                    }
                    className="rounded-xl border border-[#e4dcc9]/30 bg-white px-3 py-2.5 outline-none focus:border-[#141210]"
                  />
                  <input
                    required
                    placeholder="Pincode"
                    value={addressDraft.pincode}
                    onChange={(e) =>
                      setAddressDraft((d) => ({
                        ...d,
                        pincode: e.target.value,
                      }))
                    }
                    className="rounded-xl border border-[#e4dcc9]/30 bg-white px-3 py-2.5 outline-none focus:border-[#141210]"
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
                      className="px-4 py-2 rounded-xl bg-[#4f1891] border border-[#e4dcc9] text-white font-bold cursor-pointer"
                    >
                      Save Address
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
                      className={`p-4 rounded-2xl border-[1.5px] flex items-start justify-between gap-3 ${
                        selectedAddress?.id === addr.id
                          ? "border-[#4f1891] bg-[#ffdf23]/20 border-[#e4dcc9]"
                          : "border-[#141210]/20"
                      }`}
                    >
                      <label className="flex items-start gap-3 cursor-pointer flex-1">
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
                            onClick={() => setDefaultAddress(addr.id)}
                            className="text-[#4f1891] font-bold underline"
                          >
                            Make default
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={`Delete address for ${addr.name}`}
                          onClick={() => deleteAddress(addr.id)}
                          className="text-[#4a4640] hover:text-red-600 p-1"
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
              className="rounded-3xl bg-white border border-[#e4dcc9] p-6 shadow-[0_14px_30px_-24px_rgba(20,18,16,0.22)]"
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
                    {CHECKOUT_CONFIG.scheduledSlotLabel}
                  </strong>
                  <span className="text-[#3d3833]">
                    {CHECKOUT_CONFIG.scheduledSlotSublabel}
                  </span>
                </div>
              </div>
            </section>

            <section
              className="rounded-3xl bg-white border border-[#e4dcc9] p-6 shadow-[0_14px_30px_-24px_rgba(20,18,16,0.22)]"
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
                  <ShieldCheck size={15} /> Secured by Razorpay
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3" role="radiogroup">
                {[
                  {
                    id: "UPI",
                    title: "UPI / QR",
                    desc: "Google Pay, PhonePe, Paytm & more",
                    Icon: Smartphone,
                  },
                  {
                    id: "CARD",
                    title: "Credit / Debit Card",
                    desc: "Visa, Mastercard, RuPay",
                    Icon: CreditCard,
                  },
                  {
                    id: "NETBANKING",
                    title: "Net Banking",
                    desc: "HDFC, SBI, ICICI, Axis & more",
                    Icon: Landmark,
                  },
                  {
                    id: "COD",
                    title: "Cash on Delivery (COD)",
                    desc: "Pay in cash or UPI when your bag arrives",
                    Icon: Banknote,
                  },
                ].map(({ id, title, desc, Icon }) => (
                  <label
                    key={id}
                    className={`p-4 rounded-2xl border-[1.5px] flex items-center gap-3 cursor-pointer ${
                      paymentMethod === id
                        ? "border-[#4f1891] bg-[#ffdf23]/25 border-[#e4dcc9]"
                        : "border-[#141210]/20"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === id}
                      onChange={() => setPaymentMethod(id)}
                    />
                    <Icon size={20} className="text-[#4f1891] shrink-0" />
                    <div className="text-xs">
                      <strong className="block text-[#141210]">{title}</strong>
                      <span className="text-[#4a4640]">{desc}</span>
                    </div>
                  </label>
                ))}
              </div>
            </section>
          </div>

          <aside className="rounded-3xl bg-white border border-[#e4dcc9] p-6 shadow-[0_16px_36px_-26px_rgba(20,18,16,0.24)] space-y-5 sticky top-28">
            <h2 className="zoff-font-display text-xl font-extrabold">
              Order Summary
            </h2>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {cart.map((item) => (
                <div
                  key={`${item.product.id}-${item.selectedWeight}`}
                  className="flex items-center gap-3 text-xs"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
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
                    {formatInr(item.product.price * item.quantity)}
                  </strong>
                </div>
              ))}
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
              onClick={handlePlaceOrder}
              disabled={!selectedAddress}
              className="store-button w-full cursor-pointer"
            >
              {selectedAddress
                ? `Place Order • ${formatInr(finalTotal)}`
                : "Add a delivery address to place order"}
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
