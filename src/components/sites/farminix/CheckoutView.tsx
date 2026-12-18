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
      <div className="store-order-confirmation w-full min-h-[75vh] flex flex-col items-center justify-center p-4 sm:p-6 text-center animate-in zoom-in-95 duration-200">
        <div className="max-w-md w-full bg-slate-50/80 p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xl space-y-6">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-lg shadow-emerald-600/20">
            <CheckCircle2 className="w-10 h-10 animate-bounce" />
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Order Confirmed
            </span>
            <h1 className="text-2xl font-black text-slate-900 pt-2">
              Thank You for Your Order!
            </h1>
            <p className="text-xs text-slate-500 font-semibold">
              Order ID:{" "}
              <span className="text-[#7C3AED] font-black">
                {confirmedOrder.id}
              </span>
            </p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200 text-left space-y-2 text-xs">
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Items:</span>
              <span className="font-bold text-slate-900">
                {confirmedOrder.items.length} Item(s)
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Grand Total:</span>
              <span className="font-black text-[#7C3AED] text-sm">
                ₹{confirmedOrder.finalAmount}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Payment Status:</span>
              <span className="font-bold text-slate-800 break-words">
                {confirmedOrder.paymentMethod}
              </span>
            </div>
            <div className="flex justify-between items-start">
              <span className="text-slate-500 shrink-0">Deliver To:</span>
              <span className="font-bold text-slate-800 text-right">
                {confirmedOrder.deliveryAddress.street},{" "}
                {confirmedOrder.deliveryAddress.city}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="store-button w-full justify-center"
            onClick={() => router.push("/orders")}
          >
            View Order History
          </button>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="w-full py-3.5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-black rounded-xl shadow-md transition-all cursor-pointer"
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
        <Lock className="mx-auto text-purple-600" size={35} />
        <h1 className="text-2xl font-semibold">Log in to place your order</h1>
        <p className="text-slate-500">
          Use your email and password to continue. New to Farminix? Create an
          account in the pop-up.
        </p>
        <button
          type="button"
          className="store-button mx-auto"
          onClick={() => openAuthModal("checkout")}
        >
          Log in / Create account
        </button>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="w-full min-h-[70vh] bg-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-purple-50 rounded-full flex items-center justify-center text-[#7C3AED] mb-4 text-3xl font-black shadow-xs">
          🛒
        </div>
        <h1 className="text-2xl font-black text-slate-900">
          Your cart is empty
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          Add Farminix staples to your cart before proceeding to checkout.
        </p>
        <button
          type="button"
          className="store-button mt-6"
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
            <p>
              Fresh farm staples delivered directly from our Guntur warehouse to
              your family table.
            </p>
          </div>
          <img
            className="checkout-hero-rice"
            src="/sites/farminix/cat_rice.jpg"
            alt=""
            aria-hidden="true"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)] gap-6 items-start">
          <div className="space-y-5">
            <section
              className="rounded-3xl bg-white border border-purple-100 p-6 shadow-xs"
              aria-labelledby="address-title"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-full bg-purple-100 text-[#7C3AED] font-black flex items-center justify-center">
                    1
                  </span>
                  <div>
                    <h2 id="address-title" className="text-lg font-bold">
                      Delivery Address
                    </h2>
                    <p className="text-xs text-slate-500">
                      Choose where you want your order to be delivered.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewAddressForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7C3AED] border border-purple-200 bg-purple-50 px-3 py-2 rounded-xl"
                >
                  <Plus size={16} />
                  Add New Address
                </button>
              </div>

              {showNewAddressForm && (
                <form
                  onSubmit={handleSaveAddress}
                  className="mb-5 p-4 rounded-2xl bg-purple-50/40 border border-purple-100 grid sm:grid-cols-2 gap-3 text-xs"
                >
                  <input
                    required
                    placeholder="Full Name"
                    value={addressDraft.name}
                    onChange={(e) =>
                      setAddressDraft((d) => ({ ...d, name: e.target.value }))
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2.5"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Mobile Number"
                    value={addressDraft.phone}
                    onChange={(e) =>
                      setAddressDraft((d) => ({ ...d, phone: e.target.value }))
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2.5"
                  />
                  <input
                    required
                    placeholder="House / Street / Landmark"
                    value={addressDraft.street}
                    onChange={(e) =>
                      setAddressDraft((d) => ({ ...d, street: e.target.value }))
                    }
                    className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5"
                  />
                  <input
                    required
                    placeholder="City"
                    value={addressDraft.city}
                    onChange={(e) =>
                      setAddressDraft((d) => ({ ...d, city: e.target.value }))
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2.5"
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
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2.5"
                  />
                  <div className="sm:col-span-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowNewAddressForm(false)}
                      className="px-4 py-2 rounded-xl border border-slate-200 bg-white font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#7C3AED] text-white font-bold"
                    >
                      Save Address
                    </button>
                  </div>
                </form>
              )}

              {addresses.length === 0 ? (
                <div className="text-center py-6 space-y-2 border border-dashed border-purple-200 rounded-2xl">
                  <MapPin size={26} className="mx-auto text-purple-500" />
                  <h3 className="font-bold text-sm">
                    Where should we deliver?
                  </h3>
                  <p className="text-xs text-slate-500">
                    Add your delivery address to continue with your order.
                  </p>
                </div>
              ) : (
                <div className="space-y-3" role="radiogroup">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`p-4 rounded-2xl border flex items-start justify-between gap-3 ${
                        selectedAddress?.id === addr.id
                          ? "border-[#7C3AED] bg-purple-50/40"
                          : "border-slate-200"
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
                          <div className="font-bold text-slate-900">
                            {addr.name}{" "}
                            {addr.isDefault && (
                              <span className="ml-2 text-[10px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                                Default
                              </span>
                            )}
                          </div>
                          <div className="text-slate-600">
                            {addr.street}, {addr.city}, {addr.state} -{" "}
                            {addr.pincode}
                          </div>
                          <div className="text-slate-500">{addr.phone}</div>
                        </div>
                      </label>
                      <div className="flex items-center gap-2 text-xs">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => setDefaultAddress(addr.id)}
                            className="text-purple-700 underline"
                          >
                            Make default
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={`Delete address for ${addr.name}`}
                          onClick={() => deleteAddress(addr.id)}
                          className="text-slate-400 hover:text-red-600 p-1"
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
              className="rounded-3xl bg-white border border-purple-100 p-6 shadow-xs"
              aria-labelledby="delivery-title"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="w-9 h-9 rounded-full bg-purple-100 text-[#7C3AED] font-black flex items-center justify-center">
                  2
                </span>
                <div>
                  <h2 id="delivery-title" className="text-lg font-bold">
                    Delivery
                  </h2>
                  <p className="text-xs text-slate-500">
                    Delivery is available within and outside Guntur.
                  </p>
                </div>
              </div>
              <div className="p-4 rounded-2xl border border-[#7C3AED] bg-purple-50/40 flex items-center gap-3">
                <Truck className="text-[#7C3AED]" size={22} />
                <div className="text-xs">
                  <strong className="block text-slate-900">
                    {CHECKOUT_CONFIG.scheduledSlotLabel}
                  </strong>
                  <span className="text-slate-600">
                    {CHECKOUT_CONFIG.scheduledSlotSublabel}
                  </span>
                </div>
              </div>
            </section>

            <section
              className="rounded-3xl bg-white border border-purple-100 p-6 shadow-xs"
              aria-labelledby="payment-title"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-full bg-purple-100 text-[#7C3AED] font-black flex items-center justify-center">
                    3
                  </span>
                  <div>
                    <h2 id="payment-title" className="text-lg font-bold">
                      Payment Method
                    </h2>
                    <p className="text-xs text-slate-500">
                      Choose a secure payment method to continue.
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-purple-700 font-semibold">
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
                    className={`p-4 rounded-2xl border flex items-center gap-3 cursor-pointer ${
                      paymentMethod === id
                        ? "border-[#7C3AED] bg-purple-50/40"
                        : "border-slate-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === id}
                      onChange={() => setPaymentMethod(id)}
                    />
                    <Icon size={20} className="text-[#7C3AED] shrink-0" />
                    <div className="text-xs">
                      <strong className="block text-slate-900">{title}</strong>
                      <span className="text-slate-500">{desc}</span>
                    </div>
                  </label>
                ))}
              </div>
            </section>
          </div>

          <aside className="rounded-3xl bg-white border border-purple-100 p-6 shadow-sm space-y-5 sticky top-28">
            <h2 className="text-lg font-bold">Order Summary</h2>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {cart.map((item) => (
                <div
                  key={`${item.product.id}-${item.selectedWeight}`}
                  className="flex items-center gap-3 text-xs"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-12 h-14 object-contain rounded-lg border border-slate-100 bg-slate-50 p-1"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-slate-900 truncate">
                      {item.product.name}
                    </div>
                    <div className="text-slate-500">
                      {item.selectedWeight} × {item.quantity}
                    </div>
                  </div>
                  <strong className="text-slate-900">
                    {formatInr(item.product.price * item.quantity)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Item Subtotal</span>
                <span>{formatInr(cartSubtotal)}</span>
              </div>
              {cartDiscount > 0 && (
                <div className="flex justify-between text-purple-700 font-semibold">
                  <span>Discount</span>
                  <span>−{formatInr(cartDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Delivery</span>
                <span>{deliveryFee ? formatInr(deliveryFee) : "FREE"}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Handling &amp; packaging</span>
                <span>{formatInr(handlingFee)}</span>
              </div>
              <div className="border-t border-slate-200 pt-3 flex justify-between items-center text-base font-black text-slate-900">
                <span>Total</span>
                <span className="text-[#7C3AED]">{formatInr(finalTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={!selectedAddress}
              className="store-button w-full justify-center"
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
