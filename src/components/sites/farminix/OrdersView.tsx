"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Package } from "lucide-react";
import { formatInr } from "@/lib/farminix/utils";
import { PageHero } from "./PageHero";
import { useStore } from "./StoreContext";

const ORDER_STAGES = [
  "Confirmed",
  "Packed",
  "Out for Delivery",
  "Delivered",
] as const;

export function OrdersView() {
  const router = useRouter();
  const { user, orders, openAuthModal } = useStore();

  return (
    <div className="customer-orders min-h-[75vh]">
      <PageHero
        eyebrow="Your Farminix account"
        title="Order History"
        description="Track your placed orders, view invoice summaries, and review delivery details."
      />

      <div className="store-container store-section">
        {!user ? (
          <div className="store-empty-state">
            <Package size={36} />
            <h2>Your orders are waiting for you</h2>
            <p>Log in or create an account to view your order history.</p>
            <button
              type="button"
              className="store-button"
              onClick={() => openAuthModal("orders")}
            >
              Log in / Create account <ArrowRight size={16} />
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="store-empty-state">
            <Package size={36} />
            <h2>No orders placed yet</h2>
            <p>
              Browse Farminix essentials and place your first order for doorstep
              delivery.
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
          <div className="customer-order-list">
            {orders.map((order) => {
              const stageIdx = ORDER_STAGES.indexOf(
                order.status as (typeof ORDER_STAGES)[number]
              );
              return (
                <article key={order.id} className="customer-order">
                  <div className="customer-order-header">
                    <div>
                      <h2>Order {order.id}</h2>
                      <time dateTime={order.createdAt}>
                        {new Date(order.createdAt).toLocaleString("en-IN")}
                      </time>
                    </div>
                    <span
                      className="customer-order-status"
                      data-status={order.status}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="customer-order-items">
                    {order.items.map((item) => (
                      <div
                        key={`${item.product.id}-${item.selectedWeight}`}
                        className="customer-order-item"
                      >
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                        />
                        <div>
                          <h3>{item.product.name}</h3>
                          <p>
                            {item.selectedWeight} × {item.quantity}
                          </p>
                        </div>
                        <strong>
                          {formatInr(item.product.price * item.quantity)}
                        </strong>
                      </div>
                    ))}
                  </div>

                  <ol className="customer-order-progress">
                    {ORDER_STAGES.map((stage, idx) => (
                      <li
                        key={stage}
                        data-reached={idx <= stageIdx ? "true" : undefined}
                        aria-current={idx === stageIdx ? "step" : undefined}
                      >
                        {stage}
                      </li>
                    ))}
                  </ol>

                  <details>
                    <summary>
                      <span>Order details &amp; total</span>
                      <strong>{formatInr(order.finalAmount)}</strong>
                    </summary>
                    <div className="customer-order-details">
                      <div>
                        <h3>Delivery Address</h3>
                        <address>
                          {order.deliveryAddress.name}
                          <br />
                          {order.deliveryAddress.street},{" "}
                          {order.deliveryAddress.city},{" "}
                          {order.deliveryAddress.state} -{" "}
                          {order.deliveryAddress.pincode}
                          <br />
                          {order.deliveryAddress.phone}
                        </address>
                        <p className="mt-2">
                          Payment: {order.paymentMethod}
                        </p>
                      </div>

                      <dl>
                        <div>
                          <dt>Items subtotal</dt>
                          <dd>{formatInr(order.totalAmount)}</dd>
                        </div>
                        <div>
                          <dt>Discount</dt>
                          <dd>−{formatInr(order.discount)}</dd>
                        </div>
                        <div>
                          <dt>Delivery</dt>
                          <dd>
                            {order.deliveryFee
                              ? formatInr(order.deliveryFee)
                              : "FREE"}
                          </dd>
                        </div>
                        <div>
                          <dt>Handling &amp; packaging</dt>
                          <dd>{formatInr(order.handlingFee || 0)}</dd>
                        </div>
                        <div>
                          <dt>Total</dt>
                          <dd>
                            <strong>{formatInr(order.finalAmount)}</strong>
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </details>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
