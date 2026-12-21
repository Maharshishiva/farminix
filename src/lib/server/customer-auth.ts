import {
  createHash,
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import bcrypt from "bcryptjs";
import type { DeliveryAddress } from "@/types/farminix";
import { ensureDb, getFallbackStore, pgQuery } from "./db";
import { validDeliveryLocation } from "./delivery-policy";
import {
  allowRateLimit,
  buildCookieHeader,
  clientIpFromRequest,
  CUSTOMER_COOKIE,
  CUSTOMER_SESSION_SECONDS,
  getCookieFromRequest,
  isSameOriginRequest,
  jsonNoStore,
  parseJsonBody,
} from "./http";

const deriveKey = promisify(scrypt);

export interface CustomerAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  addresses: DeliveryAddress[];
  rewardPoints: number;
  walletBalance: number;
  createdAt?: string;
}

export interface CustomerSession {
  customerId: string;
  expiresAt: number;
}

interface RawUserRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  password_hash: string;
  role: string;
  saved_addresses?: string | DeliveryAddress[] | null;
  reward_points?: number | string | null;
  wallet_balance?: number | string | null;
  created_at?: string | Date | null;
}

interface RawSessionRow {
  token_hash: string;
  user_id: string;
  expires_at: string | Date;
}

export function mapCustomerRow(row: RawUserRow): CustomerAccount {
  const addresses: DeliveryAddress[] =
    typeof row.saved_addresses === "string"
      ? (JSON.parse(row.saved_addresses) as DeliveryAddress[])
      : Array.isArray(row.saved_addresses)
        ? row.saved_addresses
        : [];
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    passwordHash: row.password_hash,
    addresses,
    rewardPoints: Number(row.reward_points || 0),
    walletBalance: Number(row.wallet_balance || 0),
    createdAt: row.created_at
      ? new Date(row.created_at).toISOString()
      : undefined,
  };
}

export function publicCustomer(customer: CustomerAccount) {
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    addresses: customer.addresses || [],
    rewardPoints: customer.rewardPoints || 0,
    walletBalance: customer.walletBalance || 0,
  };
}

export const sessionHash = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export function customerTokenFromRequest(req: Request): string {
  const value = getCookieFromRequest(req, CUSTOMER_COOKIE);
  return /^[A-Za-z0-9_-]{43}$/.test(value) ? value : "";
}

export async function hashCustomerPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const hash = (await deriveKey(password, salt, 64)) as Buffer;
  return `scrypt:${salt}:${hash.toString("hex")}`;
}

export async function verifyCustomerPassword(
  password: string,
  encoded: string
): Promise<boolean> {
  if (!encoded.startsWith("scrypt:")) {
    return encoded ? bcrypt.compare(password, encoded) : false;
  }
  const [, salt, expected] = encoded.split(":");
  if (
    !/^[a-f0-9]{32}$/.test(salt || "") ||
    !/^[a-f0-9]{128}$/.test(expected || "")
  ) {
    return false;
  }
  const hash = (await deriveKey(password, salt, 64)) as Buffer;
  return timingSafeEqual(hash, Buffer.from(expected, "hex"));
}

function allowAttempt(identity: string): boolean {
  const store = getFallbackStore().authAttempts;
  const now = Date.now();
  if (store.size > 10000) {
    for (const [k, v] of store) {
      if (v.expiresAt <= now) store.delete(k);
    }
  }
  const prev = store.get(identity);
  const next =
    prev && prev.expiresAt > now
      ? prev
      : { count: 0, expiresAt: now + 600_000 };
  next.count += 1;
  store.set(identity, next);
  return next.count <= 20;
}

export const customerStore = {
  async findByEmail(email: string): Promise<CustomerAccount | null> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      const res = await pgQuery<RawUserRow>(
        "SELECT * FROM users WHERE email = $1",
        [email]
      );
      return res.rows[0] ? mapCustomerRow(res.rows[0]) : null;
    }
    for (const row of fallback.users.values()) {
      if (row.email.toLowerCase() === email.toLowerCase()) {
        return mapCustomerRow(row);
      }
    }
    return null;
  },

  async findById(id: string): Promise<CustomerAccount | null> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      const res = await pgQuery<RawUserRow>(
        "SELECT * FROM users WHERE id = $1",
        [id]
      );
      return res.rows[0] ? mapCustomerRow(res.rows[0]) : null;
    }
    const row = fallback.users.get(id);
    return row ? mapCustomerRow(row) : null;
  },

  async create(account: CustomerAccount): Promise<boolean> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      try {
        const existing = await pgQuery<{ id: string }>(
          "SELECT id FROM users WHERE email = $1 OR phone = $2",
          [account.email, account.phone]
        );
        if (existing.rowCount > 0) return false;
        await pgQuery(
          `INSERT INTO users (id, name, email, phone, password_hash, role, reward_points, wallet_balance, is_verified, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, 'CUSTOMER', 0, 0, true, NOW(), NOW())`,
          [
            account.id,
            account.name,
            account.email,
            account.phone,
            account.passwordHash,
          ]
        );
        return true;
      } catch (err) {
        const code = (err as { code?: string })?.code;
        if (code === "23505") return false;
        throw err;
      }
    }
    for (const row of fallback.users.values()) {
      if (
        row.email.toLowerCase() === account.email.toLowerCase() ||
        row.phone === account.phone
      ) {
        return false;
      }
    }
    const now = new Date().toISOString();
    fallback.users.set(account.id, {
      id: account.id,
      name: account.name,
      email: account.email,
      phone: account.phone,
      password_hash: account.passwordHash,
      role: "CUSTOMER",
      reward_points: 0,
      wallet_balance: 0,
      is_verified: true,
      saved_addresses: [],
      created_at: account.createdAt || now,
      updated_at: now,
    });
    return true;
  },

  async saveAddresses(
    customer: CustomerAccount,
    addresses: DeliveryAddress[]
  ): Promise<void> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      await pgQuery(
        "UPDATE users SET saved_addresses = $1, updated_at = NOW() WHERE id = $2",
        [JSON.stringify(addresses), customer.id]
      );
      return;
    }
    const row = fallback.users.get(customer.id);
    if (row) {
      row.saved_addresses = addresses;
      row.updated_at = new Date().toISOString();
    }
  },

  async putSession(hash: string, session: CustomerSession): Promise<void> {
    const { usePostgres, fallback } = await ensureDb();
    const expiresIso = new Date(session.expiresAt).toISOString();
    if (usePostgres) {
      await pgQuery("DELETE FROM customer_sessions WHERE expires_at <= NOW()");
      await pgQuery(
        "INSERT INTO customer_sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)",
        [hash, session.customerId, expiresIso]
      );
      return;
    }
    const now = Date.now();
    for (const [k, v] of fallback.customerSessions) {
      if (Date.parse(v.expires_at) <= now) fallback.customerSessions.delete(k);
    }
    fallback.customerSessions.set(hash, {
      token_hash: hash,
      user_id: session.customerId,
      expires_at: expiresIso,
    });
  },

  async getSession(hash: string): Promise<CustomerSession | null> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      const res = await pgQuery<RawSessionRow>(
        "SELECT * FROM customer_sessions WHERE token_hash = $1",
        [hash]
      );
      return res.rows[0]
        ? {
            customerId: res.rows[0].user_id,
            expiresAt: new Date(res.rows[0].expires_at).getTime(),
          }
        : null;
    }
    const row = fallback.customerSessions.get(hash);
    return row
      ? {
          customerId: row.user_id,
          expiresAt: new Date(row.expires_at).getTime(),
        }
      : null;
  },

  async deleteSession(hash: string): Promise<void> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      await pgQuery("DELETE FROM customer_sessions WHERE token_hash = $1", [
        hash,
      ]);
      return;
    }
    fallback.customerSessions.delete(hash);
  },

  async recordPaymentOrder(orderId: string, customerId: string): Promise<void> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      await pgQuery(
        "INSERT INTO customer_payment_orders (id, user_id) VALUES ($1, $2)",
        [orderId, customerId]
      );
      return;
    }
    fallback.customerPaymentOrders.set(orderId, {
      id: orderId,
      user_id: customerId,
    });
  },

  async getPaymentOrderOwner(orderId: string): Promise<string | null> {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      const res = await pgQuery<{ user_id: string }>(
        "SELECT user_id FROM customer_payment_orders WHERE id = $1",
        [orderId]
      );
      return res.rows[0]?.user_id ?? null;
    }
    return fallback.customerPaymentOrders.get(orderId)?.user_id ?? null;
  },
};

export async function authenticatedCustomer(
  req: Request
): Promise<CustomerAccount | null> {
  const token = customerTokenFromRequest(req);
  if (!token) return null;
  const session = await customerStore.getSession(sessionHash(token));
  if (!session || session.expiresAt <= Date.now()) return null;
  return customerStore.findById(session.customerId);
}

export async function handleCustomerAuthRequest(req: Request) {
  if (!["GET", "POST", "PUT", "DELETE"].includes(req.method)) {
    return jsonNoStore({ error: "Method not allowed." }, { status: 405 });
  }
  if (!isSameOriginRequest(req)) {
    return jsonNoStore(
      { error: "Please use the Farminix website to manage your account." },
      { status: 403 }
    );
  }

  try {
    if (req.method === "GET") {
      const customer = await authenticatedCustomer(req);
      return jsonNoStore({
        authenticated: Boolean(customer),
        user: customer ? publicCustomer(customer) : null,
      });
    }

    if (req.method === "DELETE") {
      const token = customerTokenFromRequest(req);
      if (token) await customerStore.deleteSession(sessionHash(token));
      return jsonNoStore(
        { authenticated: false, user: null },
        {
          headers: {
            "Set-Cookie": buildCookieHeader(req, CUSTOMER_COOKIE, "", 0),
          },
        }
      );
    }

    const body = await parseJsonBody(req);
    if (!body) {
      return jsonNoStore({ error: "Invalid request payload." }, { status: 400 });
    }

    if (req.method === "PUT") {
      const customer = await authenticatedCustomer(req);
      if (!customer) {
        return jsonNoStore(
          {
            code: "LOGIN_REQUIRED",
            error: "Please log in to manage your addresses.",
          },
          { status: 401 }
        );
      }
      const rawAddresses = body.addresses;
      if (
        !Array.isArray(rawAddresses) ||
        rawAddresses.length > 20 ||
        rawAddresses.some((entry) => {
          if (!entry || typeof entry !== "object") return true;
          const a = entry as Record<string, unknown>;
          const requiredKeys = [
            "id",
            "name",
            "street",
            "city",
            "state",
            "pincode",
            "phone",
          ];
          if (
            requiredKeys.some(
              (k) =>
                typeof a[k] !== "string" ||
                !(a[k] as string).trim() ||
                (a[k] as string).length > 300
            )
          ) {
            return true;
          }
          const pincode = (a.pincode as string).trim();
          const digits = (a.phone as string).replace(/\D/g, "");
          return !/^\d{6}$/.test(pincode) || !/^\d{10}$/.test(digits);
        })
      ) {
        return jsonNoStore(
          { error: "Enter valid delivery address details." },
          { status: 400 }
        );
      }

      const clean: DeliveryAddress[] = rawAddresses.map((entry) => {
        const a = entry as Record<string, unknown>;
        const item: DeliveryAddress = {
          id: (a.id as string).trim(),
          name: (a.name as string).trim(),
          street: (a.street as string).trim(),
          city: (a.city as string).trim(),
          state: (a.state as string).trim(),
          pincode: (a.pincode as string).trim(),
          phone: (a.phone as string).replace(/\D/g, ""),
          isDefault: Boolean(a.isDefault),
        };
        if (validDeliveryLocation(a.deliveryLocation)) {
          item.deliveryLocation = {
            lat: a.deliveryLocation.lat,
            lng: a.deliveryLocation.lng,
          };
        }
        return item;
      });

      await customerStore.saveAddresses(customer, clean);
      return jsonNoStore({
        user: publicCustomer({ ...customer, addresses: clean }),
      });
    }

    // POST login / register
    const serializedLength = JSON.stringify(body).length;
    const action = body.action;
    const email = body.email;
    const password = body.password;
    const name = body.name;
    const phone = body.phone;

    if (
      serializedLength > 4096 ||
      (action !== "login" && action !== "register") ||
      typeof email !== "string" ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== "string" ||
      password.length < (action === "register" ? 8 : 1) ||
      password.length > 128
    ) {
      return jsonNoStore(
        { error: "Enter a valid email and a password of 8–128 characters." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const clientIp = clientIpFromRequest(req);
    const identity = sessionHash(`${clientIp}:${normalizedEmail}`);
    if (
      !allowAttempt(identity) ||
      !allowRateLimit("customer-auth-ip", clientIp, 40, 600_000)
    ) {
      return jsonNoStore(
        {
          error:
            "Too many sign-in attempts. Please try again in ten minutes.",
        },
        { status: 429 }
      );
    }

    let customer: CustomerAccount | null;
    if (action === "register") {
      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 100 ||
        typeof phone !== "string" ||
        !/^\d{10}$/.test(phone.replace(/\D/g, ""))
      ) {
        return jsonNoStore(
          { error: "Enter your name and a valid 10-digit mobile number." },
          { status: 400 }
        );
      }
      customer = {
        id: `usr-${randomUUID()}`,
        name: name.trim(),
        email: normalizedEmail,
        phone: phone.replace(/\D/g, ""),
        passwordHash: await hashCustomerPassword(password),
        addresses: [],
        rewardPoints: 0,
        walletBalance: 0,
        createdAt: new Date().toISOString(),
      };
      const created = await customerStore.create(customer);
      if (!created) {
        return jsonNoStore(
          {
            code: "ACCOUNT_EXISTS",
            error:
              "An account with this email or mobile already exists. Please log in.",
          },
          { status: 409 }
        );
      }
    } else {
      customer = await customerStore.findByEmail(normalizedEmail);
      if (!customer) {
        return jsonNoStore(
          {
            code: "ACCOUNT_NOT_FOUND",
            error:
              "You need to create a Farminix account before placing an order.",
          },
          { status: 404 }
        );
      }
      const valid = await verifyCustomerPassword(
        password,
        customer.passwordHash
      );
      if (!valid) {
        return jsonNoStore(
          {
            code: "INVALID_CREDENTIALS",
            error: "The email or password is incorrect.",
          },
          { status: 401 }
        );
      }
    }

    const token = randomBytes(32).toString("base64url");
    await customerStore.putSession(sessionHash(token), {
      customerId: customer.id,
      expiresAt: Date.now() + CUSTOMER_SESSION_SECONDS * 1000,
    });

    return jsonNoStore(
      { authenticated: true, user: publicCustomer(customer) },
      {
        status: action === "register" ? 201 : 200,
        headers: {
          "Set-Cookie": buildCookieHeader(
            req,
            CUSTOMER_COOKIE,
            token,
            CUSTOMER_SESSION_SECONDS
          ),
        },
      }
    );
  } catch (err) {
    console.error("[customer-auth]", err);
    return jsonNoStore(
      {
        error:
          "Account services are temporarily unavailable. Please try again.",
      },
      { status: 503 }
    );
  }
}
