"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  IndianRupee,
  MessageCircle,
  Package,
  PackagePlus,
  Pencil,
  RefreshCw,
} from "lucide-react";
import type { SiteConfigState } from "@/lib/farminix/siteConfigTypes";
import type { OrderItem, SupportRequest } from "@/types/farminix";
import { FallbackImage } from "../FallbackImage";
import {
  formatMoney,
  getStatusTone,
  isPendingOrderStatus,
} from "./adminUtils";

export type AdminPageId =
  | "dashboard"
  | "home"
  | "products"
  | "categories"
  | "offers"
  | "orders"
  | "users"
  | "about"
  | "reach-out"
  | "queries"
  | "careers"
  | "manufacturer"
  | "social"
  | "footer"
  | "settings"
  | "checkout"
  | "cart"
  | "hero";

interface DashboardTabProps {
  config: SiteConfigState;
  orders: OrderItem[];
  enquiries: SupportRequest[];
  totalRegisteredUsers: number;
  usersWithOrders: number;
  globalSearch: string;
  loading: boolean;
  lastUpdated: Date | null;
  onRefresh: () => void;
  onNavigate: (
    page: AdminPageId,
    opts?: {
      productId?: string;
      orderId?: string;
      orderStatus?: string;
      startAdding?: boolean;
    }
  ) => void;
}

const ACTIVE_STATUS_ORDER = [
  "Order Received",
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
] as const;

export function DashboardTab({
  config,
  orders,
  enquiries,
  totalRegisteredUsers,
  usersWithOrders,
  globalSearch,
  loading,
  lastUpdated,
  onRefresh,
  onNavigate,
}: DashboardTabProps) {
  const [chartWindow, setChartWindow] = useState<7 | 14>(7);

  const products = useMemo(() => config.products || [], [config.products]);
  const upcomingProducts = useMemo(
    () => products.filter((p) => Boolean(p.catalogOnly)),
    [products]
  );
  const activeProducts = useMemo(
    () => products.filter((p) => !p.catalogOnly),
    [products]
  );
  const lowStockProducts = useMemo(
    () =>
      activeProducts.filter((p) => p.stockCount > 0 && p.stockCount <= 10),
    [activeProducts]
  );
  const outOfStockProducts = useMemo(
    () => activeProducts.filter((p) => p.stockCount <= 0),
    [activeProducts]
  );
  const stockAlertCount = lowStockProducts.length + outOfStockProducts.length;

  const nonCancelledOrders = useMemo(
    () => orders.filter((o) => o.status !== "Cancelled"),
    [orders]
  );
  const pendingOrders = useMemo(
    () => orders.filter((o) => isPendingOrderStatus(o.status)),
    [orders]
  );
  const deliveredOrders = useMemo(
    () => orders.filter((o) => o.status === "Delivered"),
    [orders]
  );
  const totalIncome = useMemo(
    () => nonCancelledOrders.reduce((sum, o) => sum + o.finalAmount, 0),
    [nonCancelledOrders]
  );
  const deliveredIncome = useMemo(
    () => deliveredOrders.reduce((sum, o) => sum + o.finalAmount, 0),
    [deliveredOrders]
  );
  const pendingIncome = useMemo(
    () => pendingOrders.reduce((sum, o) => sum + o.finalAmount, 0),
    [pendingOrders]
  );
  const codIncome = useMemo(
    () =>
      nonCancelledOrders
        .filter((o) => o.paymentMethod.toUpperCase().includes("COD"))
        .reduce((sum, o) => sum + o.finalAmount, 0),
    [nonCancelledOrders]
  );
  const onlineIncome = Math.max(0, totalIncome - codIncome);

  const todayIncome = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return nonCancelledOrders
      .filter((o) => Date.parse(o.createdAt || o.date || "") >= start.getTime())
      .reduce((sum, o) => sum + o.finalAmount, 0);
  }, [nonCancelledOrders]);

  const dailySeries = useMemo(() => {
    return Array.from({ length: chartWindow }, (_, i) => {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() - (chartWindow - 1) + i);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      const dayOrders = nonCancelledOrders.filter((o) => {
        const ts = Date.parse(o.createdAt || o.date || "");
        return ts >= start.getTime() && ts < end.getTime();
      });
      return {
        key: start.toISOString(),
        label:
          chartWindow === 7
            ? start.toLocaleDateString("en-IN", { weekday: "short" })
            : start.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        revenue: dayOrders.reduce((s, o) => s + o.finalAmount, 0),
        count: dayOrders.length,
      };
    });
  }, [nonCancelledOrders, chartWindow]);

  const maxDayRevenue = Math.max(1, ...dailySeries.map((d) => d.revenue));
  const seriesTotal = dailySeries.reduce((s, d) => s + d.revenue, 0);

  const searchTerm = globalSearch.trim().toLowerCase();

  const recentOrders = useMemo(() => {
    return orders
      .filter(
        (o) =>
          !searchTerm ||
          `${o.id} ${o.deliveryAddress.name} ${o.deliveryAddress.phone} ${o.status}`
            .toLowerCase()
            .includes(searchTerm)
      )
      .slice(0, 5);
  }, [orders, searchTerm]);

  const stockAlertsList = useMemo(() => {
    return [...outOfStockProducts, ...lowStockProducts]
      .filter(
        (p) =>
          !searchTerm ||
          `${p.name} ${p.category} ${p.id}`.toLowerCase().includes(searchTerm)
      )
      .slice(0, 5);
  }, [outOfStockProducts, lowStockProducts, searchTerm]);

  const openEnquiries = useMemo(
    () => enquiries.filter((e) => e.status === "new"),
    [enquiries]
  );

  const recentEnquiries = useMemo(() => {
    return enquiries
      .filter(
        (e) =>
          !searchTerm ||
          `${e.name} ${e.message} ${e.orderId || ""}`
            .toLowerCase()
            .includes(searchTerm)
      )
      .slice(0, 4);
  }, [enquiries, searchTerm]);

  const activeStatuses = useMemo(() => {
    return ACTIVE_STATUS_ORDER.map((status) => ({
      status,
      count: orders.filter((o) => o.status === status).length,
    })).filter((item) => item.count > 0);
  }, [orders]);

  const attentionItems = useMemo(() => {
    const items: {
      key: string;
      label: string;
      detail: string;
      tone: "tone-amber" | "tone-rose" | "tone-purple";
      onClick: () => void;
    }[] = [];

    if (pendingOrders.length > 0) {
      items.push({
        key: "pending-orders",
        label: `${pendingOrders.length} pending ${
          pendingOrders.length === 1 ? "order" : "orders"
        }`,
        detail: `${formatMoney(pendingIncome)} awaiting delivery`,
        tone: "tone-amber",
        onClick: () => onNavigate("orders", { orderStatus: "pending" }),
      });
    }

    if (openEnquiries.length > 0) {
      items.push({
        key: "open-enquiries",
        label: `${openEnquiries.length} new ${
          openEnquiries.length === 1 ? "enquiry" : "enquiries"
        }`,
        detail: "Waiting for your reply",
        tone: "tone-purple",
        onClick: () => onNavigate("queries"),
      });
    }

    if (outOfStockProducts.length > 0) {
      items.push({
        key: "out-of-stock",
        label: `${outOfStockProducts.length} out of stock`,
        detail: "Customers cannot order these items",
        tone: "tone-rose",
        onClick: () => onNavigate("products"),
      });
    }

    if (lowStockProducts.length > 0) {
      items.push({
        key: "low-stock",
        label: `${lowStockProducts.length} low stock`,
        detail: "10 units or fewer left",
        tone: "tone-amber",
        onClick: () => onNavigate("products"),
      });
    }

    return items;
  }, [
    pendingOrders.length,
    pendingIncome,
    openEnquiries.length,
    outOfStockProducts.length,
    lowStockProducts.length,
    onNavigate,
  ]);

  return (
    <div className="space-y-5 mt-5">
      {/* Compact Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="admin-eyebrow">
            <span /> STORE OVERVIEW
          </p>
          <h1 className="text-2xl font-bold text-[#181614] mt-1 tracking-[-0.02em]">
            Dashboard
          </h1>
          <p className="text-xs text-[#4a4640] mt-0.5 flex items-center gap-2">
            <span>
              {lastUpdated
                ? `Updated ${lastUpdated.toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}`
                : "Loading…"}
            </span>
            <span>·</span>
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1 font-semibold text-[#4f1891] hover:underline bg-transparent border-0 p-0"
            >
              <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate("orders", { orderStatus: "pending" })}
            className="admin-btn-secondary"
          >
            <Clock size={14} /> Pending Orders ({pendingOrders.length})
          </button>
          <button
            type="button"
            onClick={() => onNavigate("products", { startAdding: true })}
            className="admin-btn-primary"
          >
            <PackagePlus size={15} /> Add Product
          </button>
        </div>
      </div>

      {/* 4 Core KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigate("orders")}
          className="admin-card admin-kpi-card text-left flex flex-col sm:flex-row items-start gap-2.5 sm:gap-3.5 bg-white"
        >
          <span className="admin-icon tone-purple">
            <IndianRupee size={21} />
          </span>
          <div className="min-w-0 flex-1 w-full">
            <p className="text-[11.5px] sm:text-xs font-medium text-[#4a4640]">
              Total Revenue
            </p>
            <strong className="admin-kpi-value block text-xl sm:text-3xl text-[#141210] mt-0.5 sm:mt-1 tabular-nums">
              {formatMoney(totalIncome)}
            </strong>
            <p className="text-[10.5px] sm:text-[11px] text-[#4a4640] mt-1 leading-snug">
              <span className="whitespace-nowrap">
                Today {formatMoney(todayIncome)}
              </span>{" "}
              ·{" "}
              <span className="whitespace-nowrap">
                Delivered {formatMoney(deliveredIncome)}
              </span>
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("orders", { orderStatus: "pending" })}
          className="admin-card admin-kpi-card text-left flex flex-col sm:flex-row items-start gap-2.5 sm:gap-3.5 bg-white"
        >
          <span className="admin-icon tone-amber">
            <Clock size={21} />
          </span>
          <div className="min-w-0 flex-1 w-full">
            <p className="text-[11.5px] sm:text-xs font-medium text-[#4a4640]">
              Pending Orders
            </p>
            <strong className="admin-kpi-value block text-xl sm:text-3xl text-[#141210] mt-0.5 sm:mt-1 tabular-nums">
              {pendingOrders.length.toLocaleString("en-IN")}
            </strong>
            <p className="text-[10.5px] sm:text-[11px] font-bold text-[#4f1891] mt-1 leading-snug">
              {formatMoney(pendingIncome)} to fulfill · {orders.length} total
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("queries")}
          className="admin-card admin-kpi-card text-left flex flex-col sm:flex-row items-start gap-2.5 sm:gap-3.5 bg-white"
        >
          <span className="admin-icon tone-green">
            <MessageCircle size={21} />
          </span>
          <div className="min-w-0 flex-1 w-full">
            <p className="text-[11.5px] sm:text-xs font-medium text-[#4a4640]">
              Open Enquiries
            </p>
            <strong className="admin-kpi-value block text-xl sm:text-3xl text-[#141210] mt-0.5 sm:mt-1 tabular-nums">
              {openEnquiries.length.toLocaleString("en-IN")}
            </strong>
            <p className="text-[10.5px] sm:text-[11px] text-[#134427] font-semibold mt-1 leading-snug">
              {totalRegisteredUsers}{" "}
              {totalRegisteredUsers === 1 ? "customer" : "customers"} ·{" "}
              {usersWithOrders} ordered
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("products")}
          className="admin-card admin-kpi-card text-left flex flex-col sm:flex-row items-start gap-2.5 sm:gap-3.5 bg-white"
        >
          <span
            className={`admin-icon ${
              outOfStockProducts.length > 0
                ? "tone-rose"
                : lowStockProducts.length > 0
                  ? "tone-amber"
                  : "tone-green"
            }`}
          >
            <AlertTriangle size={21} />
          </span>
          <div className="min-w-0 flex-1 w-full">
            <p className="text-[11.5px] sm:text-xs font-medium text-[#4a4640]">
              Stock Alerts
            </p>
            <strong className="admin-kpi-value block text-xl sm:text-3xl text-[#141210] mt-0.5 sm:mt-1 tabular-nums">
              {stockAlertCount.toLocaleString("en-IN")}
            </strong>
            <p className="text-[10.5px] sm:text-[11px] text-[#4a4640] mt-1 leading-snug">
              {outOfStockProducts.length} out · {lowStockProducts.length} low ·{" "}
              {upcomingProducts.length} upcoming
            </p>
          </div>
        </button>
      </div>

      {/* Sales Chart + Needs Attention */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.45fr)_minmax(290px,0.85fr)] gap-5">
        <section className="admin-card flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg text-[#141210]">
                {chartWindow}-Day Sales
              </h2>
              <p className="text-xs text-[#4a4640]">
                Excludes cancelled orders
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="admin-badge tone-purple">
                Total: {formatMoney(seriesTotal)}
              </span>
              <span className="admin-badge tone-slate">
                COD {formatMoney(codIncome)} · Online {formatMoney(onlineIncome)}
              </span>
              <div className="inline-flex rounded-lg border border-[#e4dcc9] bg-[#fbf7ee] p-0.5 text-[11px] font-bold">
                {([7, 14] as const).map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setChartWindow(days)}
                    className={`px-2.5 py-1 rounded-md border-0 ${
                      chartWindow === days
                        ? "bg-[#4f1891] text-[#fff9dc]"
                        : "bg-transparent text-[#4a4640]"
                    }`}
                  >
                    {days}d
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            className={`grid gap-1.5 sm:gap-2.5 items-end h-44 pt-4 ${
              chartWindow === 7 ? "grid-cols-7" : "grid-cols-7 sm:grid-cols-14"
            }`}
          >
            {dailySeries.map((day) => {
              const pct = Math.max(
                day.revenue > 0 ? 12 : 4,
                Math.round((day.revenue / maxDayRevenue) * 100)
              );
              return (
                <div
                  key={day.key}
                  className="flex flex-col items-center gap-1 h-full justify-end min-w-0"
                >
                  {chartWindow === 7 && (
                    <span className="text-[10px] font-semibold text-[#4f1891] tabular-nums">
                      {day.revenue > 0 ? formatMoney(day.revenue) : "₹0"}
                    </span>
                  )}
                  <div
                    className="w-full max-w-[40px] rounded-t-md transition-all"
                    style={{
                      height: `${pct}%`,
                      background: day.revenue > 0 ? "#4f1891" : "#ebe6dc",
                    }}
                    title={`${day.label}: ${formatMoney(day.revenue)} (${day.count} orders)`}
                  />
                  <span className="text-[10px] font-medium text-[#4a4640] truncate max-w-full">
                    {day.label}
                  </span>
                  {chartWindow === 7 && (
                    <span className="text-[10px] text-[#6b645c]">
                      {day.count} ord
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="admin-card flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg text-[#141210]">Needs Attention</h2>
              <p className="text-xs text-[#4a4640]">
                Tasks to take care of today
              </p>
            </div>
          </div>

          {attentionItems.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 rounded-xl border border-[#134427] bg-[#dff1dc] p-5 text-center">
              <CheckCircle2 size={24} className="text-[#134427]" />
              <strong className="text-sm text-[#134427]">All caught up</strong>
              <p className="text-xs text-[#3d3833]">
                No pending orders, low stock, or unanswered enquiries.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {attentionItems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={item.onClick}
                  className="w-full flex items-center justify-between gap-3 rounded-xl border border-[#e4dcc9] bg-[#fbf7ee] hover:border-[#141210] hover:bg-white p-3 text-left"
                >
                  <div className="min-w-0">
                    <span className={`admin-badge ${item.tone}`}>
                      {item.label}
                    </span>
                    <p className="text-[11px] text-[#4a4640] mt-1">
                      {item.detail}
                    </p>
                  </div>
                  <ArrowRight size={15} className="text-[#141210] shrink-0" />
                </button>
              ))}
            </div>
          )}

          {activeStatuses.length > 0 && (
            <div className="pt-3 mt-auto border-t border-[#e4dcc9]">
              <p className="font-[family-name:var(--f-mono)] text-[10px] font-bold uppercase tracking-[0.1em] text-[#4a4640] mb-2">
                Active Order Statuses
              </p>
              <div className="flex flex-wrap gap-1.5">
                {activeStatuses.map(({ status, count }) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => onNavigate("orders", { orderStatus: status })}
                    className={`admin-badge tone-${getStatusTone(status)} hover:border-[#141210]`}
                  >
                    {status}: {count}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Recent Orders + Restock & Enquiries */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.9fr)] gap-5 items-start">
        <section className="admin-card">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg text-[#141210]">Recent Orders</h2>
              <p className="text-xs text-[#4a4640]">
                Click any order to view invoice or update status
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("orders")}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#4f1891] hover:underline bg-transparent border-0"
            >
              View all <ArrowRight size={13} />
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#4a4640]">
              {searchTerm
                ? "No orders match your search."
                : "New customer orders will appear here."}
            </div>
          ) : (
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Payment</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((o) => {
                    const isCod = o.paymentMethod.toUpperCase().includes("COD");
                    const itemCount = o.items.reduce(
                      (s, it) => s + it.quantity,
                      0
                    );
                    return (
                      <tr
                        key={o.id}
                        onClick={() => onNavigate("orders", { orderId: o.id })}
                        className="cursor-pointer"
                      >
                        <td>
                          <strong className="font-[family-name:var(--f-mono)] text-[11.5px] text-[#4f1891] whitespace-nowrap">
                            {o.id}
                          </strong>
                          <span className="block text-[10.5px] text-[#6b645c]">
                            {itemCount} {itemCount === 1 ? "item" : "items"}
                          </span>
                        </td>
                        <td>
                          <strong className="block text-[#141210]">
                            {o.deliveryAddress.name}
                          </strong>
                          <span className="text-[11px] text-[#6b645c]">
                            {o.deliveryAddress.phone}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`admin-badge ${
                              isCod ? "tone-amber" : "tone-green"
                            }`}
                          >
                            {isCod ? "COD" : "Online"}
                          </span>
                        </td>
                        <td>
                          <strong className="text-[#141210] tabular-nums">
                            {formatMoney(o.finalAmount)}
                          </strong>
                        </td>
                        <td>
                          <span
                            className={`admin-badge tone-${getStatusTone(
                              o.status
                            )}`}
                          >
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-5">
          {/* Restock Alerts */}
          <section className="admin-card">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-lg text-[#141210]">Restock Soon</h2>
                <p className="text-[11px] text-[#4a4640]">
                  Out-of-stock and low-stock products
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("products")}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#4f1891] hover:underline bg-transparent border-0"
              >
                All products <ArrowRight size={13} />
              </button>
            </div>

            {stockAlertsList.length === 0 ? (
              <div className="rounded-xl border border-[#e4dcc9] bg-[#fbf7ee] p-4 text-center text-xs text-[#4a4640]">
                <Package size={16} className="inline mr-1.5 text-[#138a44]" />
                {searchTerm
                  ? "No stock alerts match your search."
                  : upcomingProducts.length > 0
                    ? `Active stock is healthy. ${upcomingProducts.length} upcoming ${
                        upcomingProducts.length === 1 ? "item is" : "items are"
                      } listed as Upcoming.`
                    : "All products are well stocked."}
              </div>
            ) : (
              <div className="space-y-2">
                {stockAlertsList.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-2.5 rounded-xl border border-[#e4dcc9] bg-[#fbf7ee] px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FallbackImage
                        src={product.image}
                        alt=""
                        width={72}
                        height={72}
                        className="w-9 h-9 rounded-lg border border-[#e4dcc9] bg-white object-contain p-0.5 shrink-0"
                      />
                      <div className="min-w-0">
                        <strong className="block text-xs text-[#141210] truncate">
                          {product.name}
                        </strong>
                        <span
                          className={`admin-badge mt-0.5 text-[10px] py-0 px-2 ${
                            product.stockCount <= 0 ? "tone-rose" : "tone-amber"
                          }`}
                        >
                          {product.stockCount <= 0
                            ? "Out of stock"
                            : `${product.stockCount} left`}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate("products", { productId: product.id })
                      }
                      className="admin-btn-secondary py-1 px-2.5 min-h-[30px] text-[11px] shrink-0"
                    >
                      <Pencil size={11} /> Edit
                    </button>
                  </div>
                ))}
                {stockAlertCount > stockAlertsList.length && !searchTerm && (
                  <p className="text-[11px] text-[#4a4640] text-center pt-1">
                    +{stockAlertCount - stockAlertsList.length} more in{" "}
                    <button
                      type="button"
                      onClick={() => onNavigate("products")}
                      className="font-bold text-[#4f1891] hover:underline bg-transparent border-0 p-0"
                    >
                      Products
                    </button>
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Recent Enquiries */}
          <section className="admin-card">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-lg text-[#141210]">Recent Enquiries</h2>
              <button
                type="button"
                onClick={() => onNavigate("queries")}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#4f1891] hover:underline bg-transparent border-0"
              >
                Inbox <ArrowRight size={13} />
              </button>
            </div>
            {recentEnquiries.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#4a4640]">
                {searchTerm
                  ? "No enquiries match your search."
                  : "No customer enquiries yet."}
              </div>
            ) : (
              <div className="space-y-2">
                {recentEnquiries.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => onNavigate("queries")}
                    className="w-full flex items-start gap-2.5 p-2.5 rounded-xl border border-[#e4dcc9] hover:border-[#141210] text-left bg-white"
                  >
                    <span className="admin-avatar w-8 h-8 text-xs">
                      {(e.name || "?").charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <strong className="block text-xs text-[#141210] truncate">
                        {e.name || "Customer"}
                      </strong>
                      <p className="text-[11px] text-[#4a4640] truncate mt-0.5">
                        {e.message}
                      </p>
                    </div>
                    <span
                      className={`admin-badge text-[10px] py-0.5 px-2 tone-${getStatusTone(
                        e.status
                      )}`}
                    >
                      {e.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
