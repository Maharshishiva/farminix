"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Package, RefreshCw } from "lucide-react";
import { formatInr } from "@/lib/farminix/utils";
import { PageHero } from "./PageHero";
import { FallbackImage } from "./FallbackImage";
import { useStore } from "./StoreContext";

const ORDER_STAGES = [
  "Order Received",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
] as const;

function resolveStageIndex(status: string): number {
  if (status === "Confirmed") return 0;
  return ORDER_STAGES.indexOf(status as (typeof ORDER_STAGES)[number]);
}

export function OrdersView() {
  const router = useRouter();
  const {
    user,
    authReady,
    orders,
    ordersLoading,
    ordersError,
    ordersNextCursor,
    refreshOrders,
    openAuthModal,
  } = useStore();

  useEffect(() => {
    if (!user) return;
    let lastFetchedAt = Date.now();
    void refreshOrders(0);
    const onFocus = () => {
      if (Date.now() - lastFetchedAt < 30_000) return;
      lastFetchedAt = Date.now();
      void refreshOrders(0);
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [user, refreshOrders]);

  return (
    <div className="customer-orders min-h-[75vh]">
      <PageHero
        eyebrow="Your Farminix account"
        title="Order History"
        description="Track your placed orders, view invoice summaries, and review delivery details."
      />

      <div className="store-container store-section">
        {!authReady ? (
          <div className="store-empty-state">
            <Loader2 className="animate-spin text-[#4f1891]" size={30} />
            <p>Checking your account session…</p>
          </div>
        ) : !user ? (
          <div className="store-empty-state">
            <Package size={36} />
            <h2>Your orders are waiting for you</h2>
            <p>
              {ordersError ||
                "Log in or create an account to view your order history."}
            </p>
            <button
              type="button"
              className="store-button"
              onClick={() => openAuthModal("orders")}
            >
              Log in / Create account <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#4a4640]">
              <span>
                Signed in as <strong className="text-[#141210]">{user.email}</strong>
              </span>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dcc9] bg-white px-4 py-2 font-semibold text-[#4f1891] hover:border-[#4f1891] cursor-pointer"
                disabled={ordersLoading}
                onClick={() => void refreshOrders(0)}
              >
                <RefreshCw
                  size={14}
                  className={ordersLoading ? "animate-spin" : ""}
                />
                Refresh orders
              </button>
            </div>

            {ordersError && (
              <div className="customer-auth-error" role="alert">
                <p>{ordersError}</p>
                <button type="button" onClick={() => void refreshOrders(0)}>
                  Retry loading orders
                </button>
              </div>
            )}

            {ordersLoading && orders.length === 0 ? (
              <div className="store-empty-state">
                <Loader2 className="animate-spin text-[#4f1891]" size={30} />
                <p>Loading your order history…</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="store-empty-state">
                <Package size={36} />
                <h2>No orders placed yet</h2>
                <p>
                  Browse Farminix essentials and place your first order for
                  doorstep delivery.
                </p>
                <button
                  type="button"
                  className="store-button"
                  onClick={() => router.push("/products")}
                >
                  Explore products <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {orders.map((order) => {
                  const stageIdx = resolveStageIndex(order.status);
                  return (
                    <article
                      key={order.id}
                      className="rounded-3xl border border-[#e4dcc9] bg-white overflow-hidden shadow-[0_14px_30px_-24px_rgba(20,18,16,0.2)]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#f5efe4] border-b border-[#e4dcc9] px-6 py-4">
                        <div>
                          <h2 className="text-sm font-bold text-[#141210]">
                            Order {order.id}
                          </h2>
                          <time
                            className="text-xs text-[#4a4640]"
                            dateTime={order.createdAt}
                          >
                            {new Date(order.createdAt).toLocaleString("en-IN")}
                          </time>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            order.status === "Delivered"
                              ? "bg-[#dff1dc] text-[#166534]"
                              : order.status === "Cancelled"
                                ? "bg-[#fee2e2] text-[#991b1b]"
                                : "bg-[#eadbfa] text-[#4f1891]"
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <div className="divide-y divide-[#e4dcc9]/60 px-6">
                        {order.items.map((item) => (
                          <div
                            key={`${item.product.id}-${item.selectedWeight}`}
                            className="flex items-center gap-4 py-4 text-xs"
                          >
                            <FallbackImage
                              src={item.product.image}
                              alt={item.product.name}
                              width={120}
                              height={140}
                              className="h-16 w-14 rounded-xl border border-[#e4dcc9] bg-[#fbf7ee] object-contain p-1 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-[#141210] truncate">
                                {item.product.name}
                              </h3>
                              <p className="text-[#4a4640] mt-0.5">
                                {item.selectedWeight} × {item.quantity}
                              </p>
                            </div>
                            <strong className="text-[#4f1891]">
                              {formatInr(item.product.price * item.quantity)}
                            </strong>
                          </div>
                        ))}
                      </div>

                      {order.status !== "Cancelled" && (
                        <ol className="flex justify-between gap-2 px-6 pb-5 pt-2">
                          {ORDER_STAGES.map((stage, idx) => (
                            <li
                              key={stage}
                              className={`flex-1 border-t-2 pt-2 text-[10px] sm:text-[11px] ${
                                idx <= stageIdx
                                  ? "border-[#4f1891] text-[#4f1891]"
                                  : "border-[#e4dcc9] text-[#7c7166]"
                              } ${idx === stageIdx ? "font-bold" : ""}`}
                            >
                              {stage}
                            </li>
                          ))}
                        </ol>
                      )}

                      <details className="border-t border-[#e4dcc9]">
                        <summary className="flex cursor-pointer items-center justify-between gap-4 px-6 py-4 text-xs font-semibold text-[#4a4640]">
                          <span>Order details &amp; total</span>
                          <strong className="text-sm text-[#141210]">
                            {formatInr(order.finalAmount)}
                          </strong>
                        </summary>
                        <div className="grid sm:grid-cols-2 gap-6 px-6 pb-6 pt-2 text-xs">
                          <div>
                            <h3 className="font-bold text-[#141210] mb-1.5">
                              Delivery Address
                            </h3>
                            <address className="not-italic text-[#4a4640] leading-relaxed">
                              {order.deliveryAddress.name}
                              <br />
                              {order.deliveryAddress.street},{" "}
                              {order.deliveryAddress.city},{" "}
                              {order.deliveryAddress.state} -{" "}
                              {order.deliveryAddress.pincode}
                              <br />
                              {order.deliveryAddress.phone}
                            </address>
                            <p className="mt-2 font-medium text-[#141210]">
                              Payment: {order.paymentMethod}
                            </p>
                          </div>

                          <dl className="space-y-1.5 text-[#4a4640]">
                            <div className="flex justify-between">
                              <dt>Items subtotal</dt>
                              <dd>{formatInr(order.totalAmount)}</dd>
                            </div>
                            <div className="flex justify-between">
                              <dt>Discount</dt>
                              <dd>−{formatInr(order.discount)}</dd>
                            </div>
                            <div className="flex justify-between">
                              <dt>Delivery</dt>
                              <dd>
                                {order.deliveryFee
                                  ? formatInr(order.deliveryFee)
                                  : "FREE"}
                              </dd>
                            </div>
                            <div className="flex justify-between">
                              <dt>Handling &amp; packaging</dt>
                              <dd>{formatInr(order.handlingFee || 0)}</dd>
                            </div>
                            <div className="flex justify-between border-t border-[#e4dcc9] pt-2 text-[#141210] font-bold">
                              <dt>Total</dt>
                              <dd>{formatInr(order.finalAmount)}</dd>
                            </div>
                          </dl>
                        </div>
                      </details>
                    </article>
                  );
                })}

                {ordersNextCursor !== null && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      className="customer-auth-secondary max-w-xs"
                      disabled={ordersLoading}
                      onClick={() => void refreshOrders(ordersNextCursor)}
                    >
                      {ordersLoading ? "Loading…" : "Load older orders"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
