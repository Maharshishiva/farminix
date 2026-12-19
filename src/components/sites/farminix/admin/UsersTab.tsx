"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Download,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  ShoppingBag,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { customerApi } from "@/lib/farminix/customerApi";
import type { DeliveryAddress, OrderItem } from "@/types/farminix";
import { downloadCsv, formatMoney, getStatusTone } from "./adminUtils";

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  addresses?: DeliveryAddress[];
  rewardPoints?: number;
  walletBalance?: number;
  createdAt: string | null;
  orderCount: number;
  orderValue: number;
  lastOrderAt: string | null;
}

interface UsersTabProps {
  users: AdminUserRow[];
  summary: {
    totalUsers: number;
    usersWithOrders: number;
    totalOrders: number;
  };
  loading: boolean;
  globalSearch: string;
  onRefresh: () => void;
}

export function UsersTab({
  users,
  summary,
  loading,
  globalSearch,
  onRefresh,
}: UsersTabProps) {
  const [query, setQuery] = useState("");
  const [selectedDetail, setSelectedDetail] = useState<{
    user: AdminUserRow;
    orders: OrderItem[];
    nextCursor: number | null;
  } | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const filtered = useMemo(() => {
    const term = `${globalSearch} ${query}`.trim().toLowerCase();
    if (!term) return users;
    return users.filter((u) =>
      `${u.id} ${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(term)
    );
  }, [users, globalSearch, query]);

  const openUserDetail = async (customerId: string, cursor = 0) => {
    setDetailLoading(true);
    setDetailError("");
    try {
      const data = await customerApi<{
        user: AdminUserRow;
        orders: OrderItem[];
        nextCursor: number | null;
      }>(
        `/api/site-config/users?customerId=${encodeURIComponent(customerId)}&cursor=${cursor}`
      );
      setSelectedDetail((prev) =>
        cursor > 0 && prev && prev.user.id === customerId
          ? {
              user: data.user,
              orders: [...prev.orders, ...data.orders],
              nextCursor: data.nextCursor,
            }
          : data
      );
    } catch (err) {
      setDetailError(
        err instanceof Error ? err.message : "Unable to load user details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const handleExport = () => {
    downloadCsv(
      `farminix-users-${new Date().toISOString().slice(0, 10)}.csv`,
      ["User ID", "Name", "Email", "Phone", "Registered", "Orders", "Order Value"],
      filtered.map((u) => [
        u.id,
        u.name,
        u.email,
        u.phone,
        u.createdAt ? new Date(u.createdAt).toISOString() : "",
        u.orderCount,
        u.orderValue,
      ])
    );
  };

  return (
    <div className="space-y-5 mt-6">
      <section className="admin-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="admin-eyebrow">
              <span /> REGISTERED CUSTOMER ACCOUNTS
            </p>
            <h1 className="text-2xl font-bold text-[#141210] mt-1">Users</h1>
            <p className="text-xs text-[#4a4640] mt-0.5">
              Every registered customer, saved addresses, and complete order
              history.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExport}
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Total registered users", value: summary.totalUsers, Icon: Users, tone: "tone-purple" },
            { label: "Users with orders", value: summary.usersWithOrders, Icon: UserCheck, tone: "tone-green" },
            { label: "Registered user orders", value: summary.totalOrders, Icon: ShoppingBag, tone: "tone-blue" },
          ].map(({ label, value, Icon, tone }) => (
            <div
              key={label}
              className="admin-kpi-card flex items-center gap-3.5 rounded-2xl bg-[#fbf7ee] p-4 transition-all"
            >
              <span className={`admin-icon ${tone}`}>
                <Icon size={20} />
              </span>
              <div>
                <p className="text-xs font-medium text-[#4a4640]">{label}</p>
                <strong className="admin-kpi-value text-2xl text-[#141210] tabular-nums">
                  {value.toLocaleString("en-IN")}
                </strong>
              </div>
            </div>
          ))}
        </div>

        <label className="admin-search max-w-md">
          <Search size={15} />
          <input
            aria-label="Search registered users"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, mobile or user ID…"
          />
        </label>

        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Mobile number</th>
                <th>Registered</th>
                <th>Orders</th>
                <th>Order value</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td>
                    <strong className="block text-[#141210]">{u.name}</strong>
                    <span className="text-[11px] text-[#4a4640]">
                      {u.email}
                    </span>
                  </td>
                  <td>
                    <a
                      href={`tel:${u.phone}`}
                      className="text-[#4f1891] hover:underline"
                    >
                      {u.phone}
                    </a>
                  </td>
                  <td>
                    {u.createdAt
                      ? new Date(u.createdAt).toLocaleDateString("en-IN")
                      : "Not available"}
                  </td>
                  <td>{u.orderCount}</td>
                  <td className="font-bold text-[#141210]">
                    {formatMoney(u.orderValue)}
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => void openUserDetail(u.id)}
                      className="admin-btn-secondary py-1.5 px-3 text-[11px]"
                    >
                      View user <ArrowRight size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="py-12 text-center text-xs text-[#4a4640]">
            {loading
              ? "Loading registered users…"
              : users.length
                ? "No matching users."
                : "No registered users yet."}
          </div>
        )}
      </section>

      {detailError && (
        <div
          role="alert"
          className="rounded-xl border border-[#c0261a] bg-[#fef2f2] px-4 py-3 text-xs text-[#c0261a]"
        >
          {detailError}
        </div>
      )}

      {detailLoading && !selectedDetail && (
        <div className="admin-card py-10 flex items-center justify-center gap-2 text-sm text-[#4a4640]">
          <Loader2 className="animate-spin text-[#4f1891]" size={18} />
          Loading user profile…
        </div>
      )}

      {selectedDetail && (
        <section className="admin-card space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="admin-eyebrow">
                <span /> CUSTOMER PROFILE
              </p>
              <h2 className="text-xl font-bold text-[#141210] mt-1">
                {selectedDetail.user.name}
              </h2>
              <p className="text-xs text-[#4a4640] font-mono">
                {selectedDetail.user.id} · {selectedDetail.user.email} ·{" "}
                {selectedDetail.user.phone}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedDetail(null)}
              className="admin-btn-secondary px-2.5"
              aria-label="Close user details"
            >
              <X size={16} />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl bg-[#fbf7ee] border border-[#e4dcc9] p-3">
              <span className="text-[#4a4640] block">Total Orders</span>
              <strong className="text-base text-[#141210]">
                {selectedDetail.user.orderCount}
              </strong>
            </div>
            <div className="rounded-xl bg-[#fbf7ee] border border-[#e4dcc9] p-3">
              <span className="text-[#4a4640] block">Order Value</span>
              <strong className="text-base text-[#4f1891]">
                {formatMoney(selectedDetail.user.orderValue)}
              </strong>
            </div>
            <div className="rounded-xl bg-[#fbf7ee] border border-[#e4dcc9] p-3">
              <span className="text-[#4a4640] block">Reward Points</span>
              <strong className="text-base text-[#141210]">
                {selectedDetail.user.rewardPoints ?? 0}
              </strong>
            </div>
            <div className="rounded-xl bg-[#fbf7ee] border border-[#e4dcc9] p-3">
              <span className="text-[#4a4640] block">Wallet Balance</span>
              <strong className="text-base text-[#138a44]">
                {formatMoney(selectedDetail.user.walletBalance ?? 0)}
              </strong>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#4f1891] mb-2">
              Saved Addresses ({selectedDetail.user.addresses?.length || 0})
            </h3>
            {selectedDetail.user.addresses &&
            selectedDetail.user.addresses.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-3">
                {selectedDetail.user.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="rounded-xl border border-[#e4dcc9] bg-[#fbf7ee] p-3.5 text-xs space-y-1"
                  >
                    <div className="flex items-center gap-2 font-bold text-[#141210]">
                      <MapPin size={13} className="text-[#4f1891]" />
                      {addr.name}
                      {addr.isDefault && (
                        <span className="admin-badge tone-purple text-[10px]">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-[#4a4640]">
                      {addr.street}, {addr.city}, {addr.state} – {addr.pincode}
                    </p>
                    <p className="text-[#4a4640]">{addr.phone}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#4a4640]">No saved addresses yet.</p>
            )}
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#4f1891] mb-2">
              Order History ({selectedDetail.orders.length})
            </h3>
            {selectedDetail.orders.length === 0 ? (
              <p className="text-xs text-[#4a4640]">No orders placed yet.</p>
            ) : (
              <div className="space-y-2.5">
                {selectedDetail.orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-[#e4dcc9] p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <strong className="font-mono text-[#141210]">
                        {order.id}
                      </strong>
                      <span className="block text-[#4a4640] mt-0.5">
                        {new Date(
                          order.createdAt || order.date || ""
                        ).toLocaleString("en-IN")}{" "}
                        · {order.paymentMethod}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <strong className="text-[#141210]">
                        {formatMoney(order.finalAmount)}
                      </strong>
                      <span
                        className={`admin-badge tone-${getStatusTone(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
                {selectedDetail.nextCursor !== null && (
                  <button
                    type="button"
                    disabled={detailLoading}
                    onClick={() =>
                      void openUserDetail(
                        selectedDetail.user.id,
                        selectedDetail.nextCursor!
                      )
                    }
                    className="admin-btn-secondary"
                  >
                    Load older orders
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
