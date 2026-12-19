"use client";

import { useMemo, useState } from "react";
import {
  Download,
  ExternalLink,
  Package,
  Printer,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import type { OrderItem, OrderStatus } from "@/types/farminix";
import {
  downloadCsv,
  formatMoney,
  getStatusTone,
  isPendingOrderStatus,
} from "./adminUtils";

const ALL_STATUSES: OrderStatus[] = [
  "Order Received",
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

interface OrdersTabProps {
  orders: OrderItem[];
  loading: boolean;
  globalSearch: string;
  initialStatusFilter?: string;
  initialOrderId?: string;
  onRefresh: () => void;
  onUpdateStatus: (orderId: string, status: OrderStatus) => Promise<void>;
}

export function OrdersTab({
  orders,
  loading,
  globalSearch,
  initialStatusFilter = "all",
  initialOrderId,
  onRefresh,
  onUpdateStatus,
}: OrdersTabProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [paymentFilter, setPaymentFilter] = useState<"all" | "cod" | "online">(
    "all"
  );
  const [selectedId, setSelectedId] = useState<string | undefined>(
    initialOrderId
  );
  const [page, setPage] = useState(0);
  const [savingId, setSavingId] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const stats = useMemo(() => {
    const valid = orders.filter((o) => o.status !== "Cancelled");
    const pending = orders.filter((o) => isPendingOrderStatus(o.status));
    const delivered = orders.filter((o) => o.status === "Delivered");
    const cancelled = orders.filter((o) => o.status === "Cancelled");
    const totalIncome = valid.reduce((s, o) => s + o.finalAmount, 0);
    const codRevenue = valid
      .filter((o) => o.paymentMethod.toUpperCase().includes("COD"))
      .reduce((s, o) => s + o.finalAmount, 0);
    return {
      totalIncome,
      pendingCount: pending.length,
      deliveredCount: delivered.length,
      cancelledCount: cancelled.length,
      codRevenue,
      onlineRevenue: Math.max(0, totalIncome - codRevenue),
    };
  }, [orders]);

  const filtered = useMemo(() => {
    const term = `${globalSearch} ${query}`.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesText =
        !term ||
        `${o.id} ${o.deliveryAddress.name} ${o.deliveryAddress.phone} ${o.deliveryAddress.city} ${o.deliveryAddress.pincode}`
          .toLowerCase()
          .includes(term);
      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "pending"
            ? isPendingOrderStatus(o.status)
            : o.status === statusFilter;
      const isCod = o.paymentMethod.toUpperCase().includes("COD");
      const matchesPayment =
        paymentFilter === "all" ||
        (paymentFilter === "cod" ? isCod : !isCod);
      return matchesText && matchesStatus && matchesPayment;
    });
  }, [orders, globalSearch, query, statusFilter, paymentFilter]);

  const pageSize = 15;
  const maxPage = Math.max(0, Math.ceil(filtered.length / pageSize) - 1);
  const safePage = Math.min(page, maxPage);
  const pageOrders = filtered.slice(
    safePage * pageSize,
    safePage * pageSize + pageSize
  );
  const selected = orders.find((o) => o.id === selectedId);

  const handleStatusChange = async (id: string, next: OrderStatus) => {
    setSavingId(id);
    setError("");
    setNotice("");
    try {
      await onUpdateStatus(id, next);
      setNotice(`Order ${id} updated to ${next}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update order status."
      );
    } finally {
      setSavingId("");
    }
  };

  const handleExportCsv = () => {
    downloadCsv(
      `farminix-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "Order ID",
        "Date",
        "Customer",
        "Phone",
        "City",
        "State",
        "Pincode",
        "Items Count",
        "Subtotal",
        "Discount",
        "Delivery Fee",
        "Handling Fee",
        "Total",
        "Payment Method",
        "Status",
      ],
      filtered.map((o) => [
        o.id,
        new Date(o.createdAt || o.date || "").toISOString(),
        o.deliveryAddress.name,
        o.deliveryAddress.phone,
        o.deliveryAddress.city,
        o.deliveryAddress.state,
        o.deliveryAddress.pincode,
        o.items.reduce((s, it) => s + it.quantity, 0),
        o.totalAmount,
        o.discount,
        o.deliveryFee,
        o.handlingFee,
        o.finalAmount,
        o.paymentMethod,
        o.status,
      ])
    );
  };

  return (
    <div className="space-y-5 mt-6">
      {/* Income Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 no-print">
        {[
          { label: "Total Income", value: formatMoney(stats.totalIncome), tone: "tone-purple" },
          { label: "Pending Orders", value: stats.pendingCount, tone: "tone-amber" },
          { label: "Delivered", value: stats.deliveredCount, tone: "tone-green" },
          { label: "Cancelled", value: stats.cancelledCount, tone: "tone-rose" },
          { label: "COD Income", value: formatMoney(stats.codRevenue), tone: "tone-slate" },
          { label: "Online Income", value: formatMoney(stats.onlineRevenue), tone: "tone-blue" },
        ].map((item) => (
          <div key={item.label} className="admin-card admin-kpi-card py-4 px-4 transition-all">
            <span className="font-[family-name:var(--f-mono)] text-[10.5px] uppercase tracking-[0.06em] font-bold text-[#4a4640] block">
              {item.label}
            </span>
            <strong className={`mt-2 inline-block text-xl admin-kpi-value tabular-nums admin-badge ${item.tone}`}>
              {item.value}
            </strong>
          </div>
        ))}
      </div>

      {/* Main Orders Card */}
      <section className="admin-card no-print">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <p className="admin-eyebrow">
              <span /> PAYMENT TO DELIVERY
            </p>
            <h1 className="text-2xl font-bold text-[#141210] mt-1">
              Online Orders
            </h1>
            <p className="text-xs text-[#4a4640] mt-0.5">
              All website orders, including online payments and cash on delivery.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filtered.length === 0}
              className="admin-btn-secondary"
            >
              <Download size={14} /> Export CSV
            </button>
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="admin-btn-secondary"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {[
            { id: "all", label: `All (${orders.length})` },
            { id: "pending", label: `Pending (${stats.pendingCount})` },
            ...ALL_STATUSES.map((st) => ({
              id: st,
              label: `${st} (${orders.filter((o) => o.status === st).length})`,
            })),
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStatusFilter(tab.id);
                setPage(0);
              }}
              className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold ${
                statusFilter === tab.id
                  ? "border-[#141210] bg-[#4f1891] text-white"
                  : "border-[#e4dcc9] bg-[#fbf7ee] text-[#4a4640] hover:border-[#141210]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5 mb-4">
          <label className="admin-search flex-1 min-w-[200px]">
            <Search size={15} />
            <input
              aria-label="Search online orders"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder="Order ID, customer, phone, city, pincode…"
            />
          </label>
          <select
            aria-label="Payment filter"
            value={paymentFilter}
            onChange={(e) => {
              setPaymentFilter(e.target.value as "all" | "cod" | "online");
              setPage(0);
            }}
            className="admin-input w-auto"
          >
            <option value="all">All Payments</option>
            <option value="cod">Cash on Delivery (COD)</option>
            <option value="online">Razorpay Online</option>
          </select>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-[#c0261a] bg-[#fef2f2] px-4 py-3 text-xs font-medium text-[#c0261a]"
          >
            {error}
          </div>
        )}
        {notice && (
          <div
            role="status"
            className="mb-4 rounded-lg border border-[#cce7d4] bg-[#edf7f0] px-4 py-2.5 text-xs font-medium text-[#166534]"
          >
            {notice}
          </div>
        )}

        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order / Date</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {pageOrders.map((o) => {
                const isCod = o.paymentMethod.toUpperCase().includes("COD");
                return (
                  <tr key={o.id}>
                    <td>
                      <strong className="block font-mono text-[11.5px] text-[#141210]">
                        {o.id}
                      </strong>
                      <small className="text-[10.5px] text-[#4a4640]">
                        {new Date(o.createdAt || o.date || "").toLocaleString(
                          "en-IN"
                        )}
                      </small>
                    </td>
                    <td>
                      <strong className="block text-[#141210]">
                        {o.deliveryAddress.name}
                      </strong>
                      <a
                        href={`tel:${o.deliveryAddress.phone}`}
                        className="text-[11px] text-[#4f1891] hover:underline"
                      >
                        {o.deliveryAddress.phone}
                      </a>
                    </td>
                    <td>{o.items.reduce((s, it) => s + it.quantity, 0)}</td>
                    <td>
                      <strong className="text-[#141210] tabular-nums">
                        {formatMoney(o.finalAmount)}
                      </strong>
                    </td>
                    <td>
                      <span
                        className={`admin-badge ${
                          isCod ? "tone-amber" : "tone-green"
                        }`}
                      >
                        {isCod ? "COD" : "Paid online"}
                      </span>
                    </td>
                    <td>
                      <select
                        aria-label={`Status for ${o.id}`}
                        disabled={savingId === o.id}
                        value={o.status}
                        onChange={(e) =>
                          void handleStatusChange(
                            o.id,
                            e.target.value as OrderStatus
                          )
                        }
                        className="admin-input py-1.5 px-2.5 text-[11.5px] font-semibold w-auto"
                      >
                        {ALL_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => setSelectedId(o.id)}
                        className="admin-btn-secondary py-1.5 px-3 text-[11px]"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="py-12 text-center space-y-2 text-[#4a4640]">
            <Package size={28} className="mx-auto text-[#4f1891]" />
            <strong className="block text-sm text-[#141210]">
              {loading ? "Loading online orders…" : "No orders found"}
            </strong>
            <p className="text-xs">
              Confirmed website orders will appear here automatically.
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-4 mt-2 border-t border-[#e4dcc9] text-[11px] text-[#4a4640]">
          <span>{filtered.length} matching orders</span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="admin-btn-secondary py-1 px-3 text-[11px]"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= maxPage}
              onClick={() => setPage((p) => Math.min(maxPage, p + 1))}
              className="admin-btn-secondary py-1 px-3 text-[11px]"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {/* Order Details & Printable Invoice */}
      {selected && (
        <section className="admin-card space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="admin-eyebrow">
                <span /> ORDER INVOICE &amp; FULFILLMENT
              </p>
              <h2 className="text-xl font-bold text-[#141210] mt-1 font-mono">
                {selected.id}
              </h2>
              <p className="text-xs text-[#4a4640]">
                Placed{" "}
                {new Date(
                  selected.createdAt || selected.date || ""
                ).toLocaleString("en-IN")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 no-print">
              <span
                className={`admin-badge tone-${getStatusTone(selected.status)}`}
              >
                {selected.status}
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="admin-btn-secondary"
              >
                <Printer size={14} /> Print Invoice
              </button>
              <button
                type="button"
                aria-label="Close order details"
                onClick={() => setSelectedId(undefined)}
                className="admin-btn-secondary px-2.5"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#e4dcc9] bg-[#fbf7ee] p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#4f1891] mb-2">
                Delivery Address
              </h3>
              <p className="text-sm text-[#141210] leading-relaxed">
                <strong>{selected.deliveryAddress.name}</strong>
                <br />
                {selected.deliveryAddress.street}
                <br />
                {selected.deliveryAddress.city},{" "}
                {selected.deliveryAddress.state} –{" "}
                {selected.deliveryAddress.pincode}
                <br />
                <a
                  href={`tel:${selected.deliveryAddress.phone}`}
                  className="text-[#4f1891] font-medium hover:underline"
                >
                  {selected.deliveryAddress.phone}
                </a>
              </p>
              {selected.deliveryAddress.deliveryLocation && (
                <a
                  href={`https://www.openstreetmap.org/?mlat=${selected.deliveryAddress.deliveryLocation.lat}&mlon=${selected.deliveryAddress.deliveryLocation.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#4f1891] hover:underline"
                >
                  View delivery pin <ExternalLink size={12} />
                </a>
              )}
            </div>

            <div className="rounded-2xl border border-[#e4dcc9] bg-[#fbf7ee] p-4 space-y-1.5 text-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#4f1891] mb-2">
                Payment Summary
              </h3>
              <p className="font-semibold text-[#141210] mb-2">
                {selected.paymentMethod}
                {selected.couponCode ? ` · Coupon: ${selected.couponCode}` : ""}
              </p>
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatMoney(selected.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-[#138a44]">
                <span>Discount</span>
                <span>−{formatMoney(selected.discount)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span>
                  {selected.deliveryFee
                    ? formatMoney(selected.deliveryFee)
                    : "FREE"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Handling &amp; Packaging</span>
                <span>{formatMoney(selected.handlingFee || 0)}</span>
              </div>
              <div className="flex justify-between border-t border-[#e4dcc9] pt-2 text-sm font-bold text-[#141210]">
                <span>Order Total</span>
                <span className="text-[#4f1891]">
                  {formatMoney(selected.finalAmount)}
                </span>
              </div>
            </div>
          </div>

          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Pack</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {selected.items.map((item, i) => (
                  <tr key={`${item.product.id}-${i}`}>
                    <td className="font-semibold text-[#141210]">
                      {item.product.name}
                    </td>
                    <td>{item.selectedWeight}</td>
                    <td>{item.quantity}</td>
                    <td>{formatMoney(item.product.price)}</td>
                    <td className="font-bold text-[#141210]">
                      {formatMoney(item.quantity * item.product.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
