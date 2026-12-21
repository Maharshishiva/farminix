import {
  authenticatedCustomer,
  customerTokenFromRequest,
} from "./customer-auth";
import {
  ensureDb,
  getSiteConfigEntry,
  pgQuery,
  type StoredEnquiryRow,
} from "./db";
import {
  allowRateLimit,
  clientIpFromRequest,
  isSameOriginRequest,
  jsonNoStore,
  parseJsonBody,
  verifyAdminSession,
} from "./http";

export interface EnquiryRecord {
  id: string;
  name: string;
  mobile: string;
  email: string;
  message: string;
  kind: "query" | "complaint" | "compliance";
  status: "new" | "in-progress" | "resolved";
  source: "support" | "enquiry";
  customerId?: string;
  orderId?: string;
  adminNotes: string;
  publicReply: string;
  createdAt: string;
  repliedAt?: string;
  deletedAt?: string;
}

const UUID_REGEX = /^[a-f0-9-]{36}$/i;

function mapEnquiryRow(row: StoredEnquiryRow): EnquiryRecord {
  return {
    id: row.id,
    name: row.name,
    mobile: row.mobile,
    email: row.email || "",
    message: row.message,
    kind: row.kind,
    status: row.status,
    source: row.source || "enquiry",
    customerId: row.customer_id || undefined,
    orderId: row.order_id || undefined,
    adminNotes: row.admin_notes || "",
    publicReply: row.public_reply || "",
    createdAt: new Date(row.created_at).toISOString(),
    repliedAt: row.replied_at
      ? new Date(row.replied_at).toISOString()
      : undefined,
    deletedAt: row.deleted_at
      ? new Date(row.deleted_at).toISOString()
      : undefined,
  };
}

function sameEnquiry(a: EnquiryRecord, b: EnquiryRecord): boolean {
  return (
    a.name === b.name &&
    a.mobile === b.mobile &&
    (a.email || "") === (b.email || "") &&
    a.message === b.message &&
    a.kind === b.kind &&
    (a.source || "enquiry") === (b.source || "enquiry") &&
    (a.customerId || "") === (b.customerId || "") &&
    (a.orderId || "") === (b.orderId || "")
  );
}

const customerEnquiryView = (row: EnquiryRecord) => ({
  id: row.id,
  message: row.message,
  kind: row.kind,
  status: row.status,
  source: row.source || "enquiry",
  orderId: row.orderId,
  createdAt: row.createdAt,
  publicReply: row.publicReply || "",
  repliedAt: row.repliedAt,
});

const enquiryStore = {
  async enabled(): Promise<boolean> {
    const { config } = await getSiteConfigEntry();
    return config.queriesPage?.enabled !== false;
  },

  async orderOwner(id: string): Promise<string | null> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      const res = await pgQuery<{ user_id: string | null }>(
        "SELECT user_id FROM orders WHERE id = $1",
        [id]
      );
      return res.rows[0]?.user_id ?? null;
    }
    return fallback.orders.get(id)?.user_id ?? null;
  },

  async create(row: EnquiryRecord): Promise<EnquiryRecord | null> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      await pgQuery(
        `INSERT INTO customer_enquiries (id, name, mobile, email, message, kind, source, customer_id, order_id, status, admin_notes, public_reply, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'new', '', '', NOW())
         ON CONFLICT (id) DO NOTHING`,
        [
          row.id,
          row.name,
          row.mobile,
          row.email,
          row.message,
          row.kind,
          row.source,
          row.customerId || null,
          row.orderId || null,
        ]
      );
      const saved = await pgQuery<StoredEnquiryRow>(
        "SELECT * FROM customer_enquiries WHERE id = $1",
        [row.id]
      );
      if (!saved.rows[0]) throw new Error("Enquiry persistence failed.");
      const mapped = mapEnquiryRow(saved.rows[0]);
      return sameEnquiry(mapped, row) ? mapped : null;
    }

    const existing = fallback.enquiries.get(row.id);
    if (existing) {
      const mapped = mapEnquiryRow(existing);
      return sameEnquiry(mapped, row) ? mapped : null;
    }
    const stored: StoredEnquiryRow = {
      id: row.id,
      name: row.name,
      mobile: row.mobile,
      email: row.email,
      message: row.message,
      kind: row.kind,
      source: row.source,
      customer_id: row.customerId || null,
      order_id: row.orderId || null,
      status: "new",
      admin_notes: "",
      public_reply: "",
      created_at: new Date().toISOString(),
      replied_at: null,
      deleted_at: null,
    };
    fallback.enquiries.set(row.id, stored);
    return mapEnquiryRow(stored);
  },

  async list(
    page: number,
    trash: boolean,
    customerId?: string
  ): Promise<{ enquiries: EnquiryRecord[]; total: number }> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      const filter = customerId
        ? "customer_id = $1 AND deleted_at IS NULL"
        : trash
          ? "deleted_at IS NOT NULL"
          : "deleted_at IS NULL";
      const params = customerId
        ? [customerId, 25, page * 25]
        : [25, page * 25];
      const [rowsRes, countRes] = await Promise.all([
        pgQuery<StoredEnquiryRow>(
          `SELECT * FROM customer_enquiries WHERE ${filter} ORDER BY created_at DESC, id DESC LIMIT $${customerId ? 2 : 1} OFFSET $${customerId ? 3 : 2}`,
          params
        ),
        pgQuery<{ total: string | number }>(
          `SELECT COUNT(*) AS total FROM customer_enquiries WHERE ${filter}`,
          customerId ? [customerId] : []
        ),
      ]);
      return {
        enquiries: rowsRes.rows.map(mapEnquiryRow),
        total: Number(countRes.rows[0]?.total || 0),
      };
    }

    let list = Array.from(fallback.enquiries.values());
    if (customerId) {
      list = list.filter(
        (e) => e.customer_id === customerId && e.deleted_at === null
      );
    } else if (trash) {
      list = list.filter((e) => e.deleted_at !== null);
    } else {
      list = list.filter((e) => e.deleted_at === null);
    }
    list.sort(
      (a, b) =>
        Date.parse(b.created_at) - Date.parse(a.created_at) ||
        b.id.localeCompare(a.id)
    );
    const total = list.length;
    const paged = list.slice(page * 25, page * 25 + 25).map(mapEnquiryRow);
    return { enquiries: paged, total };
  },

  async update(
    id: string,
    status: EnquiryRecord["status"],
    adminNotes: string,
    publicReply?: string
  ): Promise<EnquiryRecord | null> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      const res =
        publicReply === undefined
          ? await pgQuery<StoredEnquiryRow>(
              "UPDATE customer_enquiries SET status = $1, admin_notes = $2 WHERE id = $3 RETURNING *",
              [status, adminNotes, id]
            )
          : await pgQuery<StoredEnquiryRow>(
              `UPDATE customer_enquiries
               SET status = $1, admin_notes = $2,
                   replied_at = CASE WHEN public_reply IS DISTINCT FROM $3 THEN NOW() ELSE replied_at END,
                   public_reply = $3
               WHERE id = $4
               RETURNING *`,
              [status, adminNotes, publicReply, id]
            );
      return res.rows[0] ? mapEnquiryRow(res.rows[0]) : null;
    }

    const row = fallback.enquiries.get(id);
    if (!row) return null;
    row.status = status;
    row.admin_notes = adminNotes;
    if (publicReply !== undefined) {
      if (row.public_reply !== publicReply) {
        row.replied_at = new Date().toISOString();
      }
      row.public_reply = publicReply;
    }
    return mapEnquiryRow(row);
  },

  async move(id: string, restore: boolean): Promise<EnquiryRecord | null> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      const res = await pgQuery<StoredEnquiryRow>(
        `UPDATE customer_enquiries SET deleted_at = ${restore ? "NULL" : "NOW()"} WHERE id = $1 RETURNING *`,
        [id]
      );
      return res.rows[0] ? mapEnquiryRow(res.rows[0]) : null;
    }
    const row = fallback.enquiries.get(id);
    if (!row) return null;
    row.deleted_at = restore ? null : new Date().toISOString();
    return mapEnquiryRow(row);
  },
};

export async function handleEnquiriesRequest(req: Request) {
  if (!["POST", "GET", "PATCH", "DELETE"].includes(req.method)) {
    return jsonNoStore({ error: "Method not allowed." }, { status: 405 });
  }
  const url = new URL(req.url);
  const mine = req.method === "GET" && url.searchParams.get("mine") === "1";
  const isAdmin = verifyAdminSession(req);

  if (req.method !== "POST" && !mine && !isAdmin) {
    return jsonNoStore(
      { error: "Please sign in as an administrator to view customer enquiries." },
      { status: 401 }
    );
  }
  if (!isSameOriginRequest(req)) {
    return jsonNoStore(
      { error: "Please use the Farminix website to manage support requests." },
      { status: 403 }
    );
  }

  try {
    if (req.method === "POST") {
      if (!allowRateLimit("enquiries", clientIpFromRequest(req), 15, 600_000)) {
        return jsonNoStore(
          { error: "Too many messages submitted. Please wait a few minutes and try again." },
          { status: 429 }
        );
      }
      const body = await parseJsonBody(req);
      if (!body || JSON.stringify(body).length > 20000) {
        return jsonNoStore({ error: "Message is too long." }, { status: 400 });
      }
      const { name, mobile, email, message, kind, website, requestId, orderId } =
        body;
      if (website) {
        return jsonNoStore(
          { error: "Unable to submit this enquiry." },
          { status: 400 }
        );
      }
      if (
        typeof name !== "string" ||
        name.trim().length < 2 ||
        name.length > 120 ||
        typeof message !== "string" ||
        message.trim().length < 5 ||
        message.length > 5000
      ) {
        return jsonNoStore(
          {
            error:
              "Enter your name and a message between 5 and 5,000 characters.",
          },
          { status: 400 }
        );
      }
      if (
        typeof mobile !== "string" ||
        !/^\+?[\d\s()-]{10,24}$/.test(mobile) ||
        mobile.replace(/\D/g, "").length < 10 ||
        mobile.replace(/\D/g, "").length > 15
      ) {
        return jsonNoStore(
          { error: "Enter a valid mobile number." },
          { status: 400 }
        );
      }
      if (
        email &&
        (typeof email !== "string" ||
          email.length > 254 ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      ) {
        return jsonNoStore(
          { error: "Enter a valid email address or leave it empty." },
          { status: 400 }
        );
      }
      if (
        (kind !== "query" && kind !== "complaint" && kind !== "compliance") ||
        typeof requestId !== "string" ||
        !UUID_REGEX.test(requestId)
      ) {
        return jsonNoStore(
          {
            error:
              "Select an enquiry topic and refresh the page if necessary.",
          },
          { status: 400 }
        );
      }
      if (
        orderId !== undefined &&
        (typeof orderId !== "string" || orderId.length > 100)
      ) {
        return jsonNoStore(
          { error: "Enter a valid order reference." },
          { status: 400 }
        );
      }

      const hasToken = Boolean(customerTokenFromRequest(req));
      const customer = hasToken ? await authenticatedCustomer(req) : null;
      if (hasToken && !customer) {
        return jsonNoStore(
          {
            error:
              "Your login expired. Sign in again and retry; your message has been retained.",
          },
          { status: 401 }
        );
      }

      const linkedOrder =
        typeof orderId === "string" && orderId.trim()
          ? orderId.trim()
          : undefined;
      if (
        linkedOrder &&
        (!customer || (await enquiryStore.orderOwner(linkedOrder)) !== customer.id)
      ) {
        return jsonNoStore(
          {
            error:
              "Select an order from your own account, or include your reference in the message instead.",
          },
          { status: 400 }
        );
      }
      if (!(await enquiryStore.enabled())) {
        return jsonNoStore(
          {
            error:
              "Support requests are currently unavailable. Please use the listed contact options.",
          },
          { status: 403 }
        );
      }

      const record: EnquiryRecord = {
        id: requestId,
        name: name.trim(),
        mobile: mobile.trim(),
        email: typeof email === "string" ? email.trim() : "",
        message: message.trim(),
        kind,
        source: body.source === "support" ? "support" : "enquiry",
        customerId: customer?.id,
        orderId: linkedOrder,
        status: "new",
        adminNotes: "",
        publicReply: "",
        createdAt: new Date().toISOString(),
      };
      const saved = await enquiryStore.create(record);
      if (!saved) {
        return jsonNoStore(
          {
            error:
              "This reference was used for a different request. Start a new request and try again.",
          },
          { status: 409 }
        );
      }
      return jsonNoStore({ id: saved.id }, { status: 201 });
    }

    if (req.method === "GET") {
      const page = Number(url.searchParams.get("page") || 0);
      if (!Number.isInteger(page) || page < 0 || page > 100000) {
        return jsonNoStore(
          { error: "Invalid support-history page." },
          { status: 400 }
        );
      }
      if (mine) {
        const customer = await authenticatedCustomer(req);
        if (!customer) {
          return jsonNoStore(
            { error: "Please log in to view your support requests." },
            { status: 401 }
          );
        }
        const result = await enquiryStore.list(page, false, customer.id);
        return jsonNoStore({
          enquiries: result.enquiries
            .filter((row) => row.customerId === customer.id && !row.deletedAt)
            .map(customerEnquiryView),
          total: result.total,
          page,
        });
      }
      const trash = url.searchParams.get("trash") === "1";
      return jsonNoStore({
        ...(await enquiryStore.list(page, trash)),
        page,
      });
    }

    const body = await parseJsonBody(req);
    const id = body?.id;
    if (typeof id !== "string" || !/^[a-z0-9_-]{1,100}$/i.test(id)) {
      return jsonNoStore(
        { error: "Invalid enquiry reference." },
        { status: 400 }
      );
    }

    if (req.method === "DELETE" || body?.action === "restore") {
      const restore = body?.action === "restore";
      const updated = await enquiryStore.move(id, restore);
      if (!updated) {
        return jsonNoStore({ error: "Enquiry not found." }, { status: 404 });
      }
      return jsonNoStore({ enquiry: updated, deleted: !restore });
    }

    const status = body?.status;
    const adminNotes = body?.adminNotes;
    const publicReply = body?.publicReply;
    if (
      (status !== "new" &&
        status !== "in-progress" &&
        status !== "resolved") ||
      typeof adminNotes !== "string" ||
      adminNotes.length > 5000 ||
      (publicReply !== undefined &&
        (typeof publicReply !== "string" || publicReply.length > 5000))
    ) {
      return jsonNoStore(
        { error: "Invalid enquiry update." },
        { status: 400 }
      );
    }
    const updated = await enquiryStore.update(
      id,
      status,
      adminNotes.trim(),
      typeof publicReply === "string" ? publicReply.trim() : undefined
    );
    if (!updated) {
      return jsonNoStore({ error: "Enquiry not found." }, { status: 404 });
    }
    return jsonNoStore({ enquiry: updated });
  } catch (err) {
    console.error("[enquiries]", err);
    const msg =
      req.method === "POST"
        ? "Unable to reach support storage. Your request has not been confirmed. Please retry with the same message."
        : req.method === "GET"
          ? "Unable to load support requests. Please retry."
          : "Unable to confirm this update. Refresh the inbox and try again.";
    return jsonNoStore({ error: msg }, { status: 503 });
  }
}
