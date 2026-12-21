import { mapCustomerRow, publicCustomer, type CustomerAccount } from "./customer-auth";
import { sqlCustomerOrder, type CustomerOrderView, type RawOrderRow } from "./customer-order-view";
import { ensureDb, pgQuery } from "./db";
import { isSameOriginRequest, jsonNoStore, verifyAdminSession } from "./http";

export interface CustomerOrderSummary {
  customerId: string;
  orderCount: number;
  orderValue: number;
  lastOrderAt: string | null;
}

const validDate = (value: unknown): string | null =>
  typeof value === "string" && Number.isFinite(Date.parse(value))
    ? new Date(value).toISOString()
    : null;

const userView = (
  account: CustomerAccount,
  summary?: CustomerOrderSummary
) => ({
  ...publicCustomer(account),
  createdAt: validDate(account.createdAt),
  orderCount: summary?.orderCount || 0,
  orderValue: summary?.orderValue || 0,
  lastOrderAt: validDate(summary?.lastOrderAt),
});

const adminUserStore = {
  async listCustomers(): Promise<CustomerAccount[]> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      const res = await pgQuery<{
        id: string;
        name: string;
        email: string;
        phone: string;
        role: string;
        saved_addresses?: string | null;
        reward_points?: number;
        wallet_balance?: number;
        created_at?: string | Date;
      }>(
        "SELECT id, name, email, phone, role, saved_addresses, reward_points, wallet_balance, created_at FROM users WHERE role = $1 ORDER BY created_at DESC",
        ["CUSTOMER"]
      );
      return res.rows.map((r) =>
        mapCustomerRow({
          ...r,
          password_hash: "",
          saved_addresses: r.saved_addresses ?? undefined,
        })
      );
    }
    return Array.from(fallback.users.values())
      .filter((u) => u.role === "CUSTOMER")
      .map(mapCustomerRow);
  },

  async findCustomer(id: string): Promise<CustomerAccount | null> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      const res = await pgQuery<{
        id: string;
        name: string;
        email: string;
        phone: string;
        role: string;
        saved_addresses?: string | null;
        reward_points?: number;
        wallet_balance?: number;
        created_at?: string | Date;
      }>(
        "SELECT id, name, email, phone, role, saved_addresses, reward_points, wallet_balance, created_at FROM users WHERE id = $1",
        [id]
      );
      const row = res.rows[0];
      return row && row.role === "CUSTOMER"
        ? mapCustomerRow({
            ...row,
            password_hash: "",
            saved_addresses: row.saved_addresses ?? undefined,
          })
        : null;
    }
    const row = fallback.users.get(id);
    return row && row.role === "CUSTOMER" ? mapCustomerRow(row) : null;
  },

  async summaries(): Promise<CustomerOrderSummary[]> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      const res = await pgQuery<{
        user_id: string;
        order_count: string | number;
        order_value: string | number;
        last_order_at: string | Date | null;
      }>(
        "SELECT user_id, COUNT(*) AS order_count, COALESCE(SUM(final_amount), 0) AS order_value, MAX(created_at) AS last_order_at FROM orders WHERE user_id IS NOT NULL GROUP BY user_id"
      );
      return res.rows.map((r) => ({
        customerId: r.user_id,
        orderCount: Number(r.order_count),
        orderValue: Number(r.order_value),
        lastOrderAt: r.last_order_at
          ? new Date(r.last_order_at).toISOString()
          : null,
      }));
    }

    const totals = new Map<string, CustomerOrderSummary>();
    for (const order of fallback.orders.values()) {
      if (!order.user_id) continue;
      const entry = totals.get(order.user_id) || {
        customerId: order.user_id,
        orderCount: 0,
        orderValue: 0,
        lastOrderAt: null,
      };
      entry.orderCount += 1;
      entry.orderValue += Number(order.final_amount) || 0;
      if (
        !entry.lastOrderAt ||
        Date.parse(order.created_at) > Date.parse(entry.lastOrderAt)
      ) {
        entry.lastOrderAt = new Date(order.created_at).toISOString();
      }
      totals.set(order.user_id, entry);
    }
    return [...totals.values()];
  },

  async orders(
    id: string,
    cursor: number
  ): Promise<{ orders: CustomerOrderView[]; nextCursor: number | null }> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      const res = await pgQuery<RawOrderRow>(
        "SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT 21 OFFSET $2",
        [id, cursor]
      );
      return {
        orders: res.rows.slice(0, 20).map(sqlCustomerOrder),
        nextCursor: res.rows.length > 20 ? cursor + 20 : null,
      };
    }

    const matches = Array.from(fallback.orders.values())
      .filter((o) => o.user_id === id)
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
    const slice = matches.slice(cursor, cursor + 21);
    return {
      orders: slice.slice(0, 20).map(sqlCustomerOrder),
      nextCursor: slice.length > 20 ? cursor + 20 : null,
    };
  },
};

export async function listOrdersForCustomer(
  customerId: string,
  cursor: number
): Promise<{ orders: CustomerOrderView[]; nextCursor: number | null }> {
  return adminUserStore.orders(customerId, cursor);
}

export async function handleAdminUsersRequest(req: Request) {
  if (!verifyAdminSession(req)) {
    return jsonNoStore(
      { error: "Sign in as an administrator to view users." },
      { status: 401 }
    );
  }
  if (req.method !== "GET") {
    return jsonNoStore({ error: "Method not allowed." }, { status: 405 });
  }
  if (!isSameOriginRequest(req)) {
    return jsonNoStore(
      { error: "Please use the Farminix admin website." },
      { status: 403 }
    );
  }

  const url = new URL(req.url);
  const customerId = url.searchParams.get("customerId");
  const search = url.searchParams.get("search") || "";
  const pageNumber = Number(url.searchParams.get("page") || "0");
  const offset = Number(url.searchParams.get("cursor") || "0");

  if (
    (customerId !== null && (!customerId || customerId.length > 100)) ||
    search.length > 200
  ) {
    return jsonNoStore({ error: "Invalid user search." }, { status: 400 });
  }
  if (
    !Number.isInteger(pageNumber) ||
    pageNumber < 0 ||
    pageNumber > 100000 ||
    !Number.isInteger(offset) ||
    offset < 0 ||
    offset > 100000
  ) {
    return jsonNoStore(
      { error: "Invalid user-history page." },
      { status: 400 }
    );
  }

  try {
    if (customerId) {
      const account = await adminUserStore.findCustomer(customerId);
      if (!account) {
        return jsonNoStore(
          { error: "Registered user not found." },
          { status: 404 }
        );
      }
      const [summaries, history] = await Promise.all([
        adminUserStore.summaries(),
        adminUserStore.orders(account.id, offset),
      ]);
      return jsonNoStore({
        user: userView(
          account,
          summaries.find((s) => s.customerId === account.id)
        ),
        ...history,
      });
    }

    const [accounts, summaries] = await Promise.all([
      adminUserStore.listCustomers(),
      adminUserStore.summaries(),
    ]);
    const byCustomer = new Map(summaries.map((s) => [s.customerId, s]));
    const registered = accounts.map((a) => userView(a, byCustomer.get(a.id)));
    const q = search.trim().toLowerCase();
    const matching = registered
      .filter((u) =>
        `${u.id} ${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(q)
      )
      .sort(
        (a, b) =>
          (Date.parse(b.createdAt || "") || 0) -
            (Date.parse(a.createdAt || "") || 0) ||
          a.name.localeCompare(b.name) ||
          a.id.localeCompare(b.id)
      );
    const pageSize = 25;
    const start = pageNumber * pageSize;

    return jsonNoStore({
      users: matching.slice(start, start + pageSize),
      totalUsers: registered.length,
      usersWithOrders: registered.filter((u) => u.orderCount > 0).length,
      totalOrders: registered.reduce((sum, u) => sum + u.orderCount, 0),
      matchedUsers: matching.length,
      page: pageNumber,
      pageSize,
      hasMore: start + pageSize < matching.length,
    });
  } catch (err) {
    console.error("[admin-users]", err);
    return jsonNoStore(
      { error: "Unable to load registered users. Please try again." },
      { status: 503 }
    );
  }
}
