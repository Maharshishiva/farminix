import fs from "node:fs";
import path from "node:path";
import pg from "pg";
import {
  buildDefaultSiteConfig,
  type SiteConfigState,
} from "@/lib/farminix/siteConfigTypes";
import type {
  CategoryItem,
  DeliveryAddress,
  Product,
} from "@/types/farminix";

const { Pool } = pg;

export const SITE_CONFIG_KEY = "farminix:site-config:v1";

export type SiteConfigDocument = SiteConfigState;

export interface StoredUserRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  password_hash: string;
  role: string;
  reward_points: number;
  wallet_balance: number;
  is_verified: boolean;
  saved_addresses: DeliveryAddress[];
  created_at: string;
  updated_at: string;
}

export interface StoredOrderRow {
  id: string;
  request_id: string | null;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  delivery_address: DeliveryAddress;
  items: unknown[];
  total_amount: number;
  discount_amount: number;
  delivery_fee: number;
  handling_fee: number;
  final_amount: number;
  coupon_code: string | null;
  status: string;
  estimated_time: string;
  payment_method: string;
  payment_details: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface StoredEnquiryRow {
  id: string;
  name: string;
  mobile: string;
  email: string;
  message: string;
  kind: "query" | "complaint" | "compliance";
  source: "support" | "enquiry";
  customer_id: string | null;
  order_id: string | null;
  status: "new" | "in-progress" | "resolved";
  admin_notes: string;
  public_reply: string;
  created_at: string;
  replied_at: string | null;
  deleted_at: string | null;
}

export interface StoredNewsletterRow {
  id: string;
  contact: string;
  channel: "email" | "whatsapp";
  source: "footer" | "blog";
  created_at: string;
}

export interface StoredCareerApplicationRow {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: string;
  address: string;
  experience: string;
  description: string;
  created_at: string;
}

export interface FallbackStore {
  siteConfig: Map<
    string,
    { config: SiteConfigDocument; inventoryRevision: number; updatedAt: Date }
  >;
  products: Map<string, Product>;
  categories: Map<string, CategoryItem>;
  users: Map<string, StoredUserRow>;
  customerSessions: Map<
    string,
    { token_hash: string; user_id: string; expires_at: string }
  >;
  customerPaymentOrders: Map<string, { id: string; user_id: string }>;
  orders: Map<string, StoredOrderRow>;
  enquiries: Map<string, StoredEnquiryRow>;
  newsletterSubscribers: Map<string, StoredNewsletterRow>;
  careerApplications: Map<string, StoredCareerApplicationRow>;
  authAttempts: Map<string, { count: number; expiresAt: number }>;
}

interface DbGlobalState {
  pool: pg.Pool | null;
  usePostgres: boolean;
  initPromise: Promise<boolean> | null;
  fallback: FallbackStore;
  fallbackSeeded: boolean;
}

const DEFAULT_INITIAL_CONFIG: SiteConfigDocument = buildDefaultSiteConfig();

const g = globalThis as typeof globalThis & {
  __farminixDbState?: DbGlobalState;
};

function getDbState(): DbGlobalState {
  if (!g.__farminixDbState) {
    g.__farminixDbState = {
      pool: null,
      usePostgres: false,
      initPromise: null,
      fallbackSeeded: false,
      fallback: {
        siteConfig: new Map(),
        products: new Map(),
        categories: new Map(),
        users: new Map(),
        customerSessions: new Map(),
        customerPaymentOrders: new Map(),
        orders: new Map(),
        enquiries: new Map(),
        newsletterSubscribers: new Map(),
        careerApplications: new Map(),
        authAttempts: new Map(),
      },
    };
  }
  return g.__farminixDbState;
}

function seedFallback(state: DbGlobalState) {
  if (state.fallbackSeeded) return;
  const config = structuredClone(DEFAULT_INITIAL_CONFIG);
  state.fallback.siteConfig.set(SITE_CONFIG_KEY, {
    config,
    inventoryRevision: 0,
    updatedAt: new Date(),
  });
  for (const prod of config.products) {
    state.fallback.products.set(prod.id, structuredClone(prod));
  }
  for (const cat of config.categories) {
    state.fallback.categories.set(cat.id, structuredClone(cat));
  }
  state.fallbackSeeded = true;
}

async function seedPostgresData(client: pg.PoolClient) {
  const config = structuredClone(DEFAULT_INITIAL_CONFIG);
  await client.query(
    `INSERT INTO site_config (key, config, inventory_revision, updated_at)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (key) DO NOTHING`,
    [SITE_CONFIG_KEY, JSON.stringify(config), 0]
  );

  for (const cat of config.categories) {
    await client.query(
      `INSERT INTO categories (id, name, image, item_count, enabled)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (id) DO NOTHING`,
      [cat.id, cat.name, cat.image, cat.itemCount || 0, cat.enabled !== false]
    );
  }

  for (const prod of config.products) {
    await client.query(
      `INSERT INTO products (id, name, brand, category, weight, price, old_price, discount_percentage, image_url, description, stock_qty, in_stock, enabled, raw_data)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       ON CONFLICT (id) DO NOTHING`,
      [
        prod.id,
        prod.name,
        prod.brand || "Farminix",
        prod.category || "General",
        prod.weight || "1 unit",
        prod.price || 0,
        prod.oldPrice || null,
        Math.round(prod.discountPercentage || 0),
        prod.image || "",
        prod.description || "",
        Math.max(0, Math.floor(prod.stockCount || 0)),
        prod.inStock !== false,
        prod.enabled !== false,
        JSON.stringify(prod),
      ]
    );
  }
}

export async function ensureDb(): Promise<{
  usePostgres: boolean;
  fallback: FallbackStore;
}> {
  const state = getDbState();
  if (!state.initPromise) {
    state.initPromise = initDatabase(state);
  }
  const connected = await state.initPromise;
  if (!connected && (process.env.DATABASE_URL?.trim() || process.env.PGHOST?.trim() || process.env.PGDATABASE?.trim())) {
    // Allow retry on a subsequent request if PostgreSQL was temporarily unavailable at boot.
    state.initPromise = null;
  }
  return { usePostgres: state.usePostgres, fallback: state.fallback };
}

async function initDatabase(state: DbGlobalState): Promise<boolean> {
  const databaseUrl = process.env.DATABASE_URL?.trim() || "";
  const pgHost = process.env.PGHOST?.trim() || "";
  const pgDatabase = process.env.PGDATABASE?.trim() || "";
  const hasPgConfig = Boolean(databaseUrl || pgHost || pgDatabase);

  if (!hasPgConfig) {
    console.log(
      "[Farminix DB] No DATABASE_URL/PGHOST configured. Using in-memory fallback store."
    );
    seedFallback(state);
    state.usePostgres = false;
    return false;
  }

  try {
    const pool = databaseUrl
      ? new Pool({
          connectionString: databaseUrl,
          ssl:
            databaseUrl.includes("sslmode=require") ||
            databaseUrl.includes("supabase") ||
            databaseUrl.includes("neon")
              ? {
                  rejectUnauthorized:
                    process.env.PG_SSL_REJECT_UNAUTHORIZED !== "false",
                }
              : false,
          max: 15,
          idleTimeoutMillis: 30000,
          connectionTimeoutMillis: 5000,
        })
      : new Pool({
          host: pgHost || "localhost",
          port: parseInt(process.env.PGPORT || "5432", 10),
          user: process.env.PGUSER || "postgres",
          password: process.env.PGPASSWORD || "",
          database: pgDatabase || "farminix_db",
          max: 15,
          idleTimeoutMillis: 30000,
          connectionTimeoutMillis: 5000,
        });

    pool.on("error", (err) => {
      console.error("[Farminix DB] Idle pool error:", err.message);
    });

    const client = await pool.connect();
    try {
      const schemaPath = path.join(process.cwd(), "database", "schema.sql");
      if (fs.existsSync(schemaPath)) {
        const schemaSql = fs.readFileSync(schemaPath, "utf8");
        await client.query(schemaSql);
      }

      const existing = await client.query(
        "SELECT key FROM site_config WHERE key = $1 LIMIT 1",
        [SITE_CONFIG_KEY]
      );
      if ((existing.rowCount ?? 0) === 0) {
        await seedPostgresData(client);
      }

      state.pool = pool;
      state.usePostgres = true;
      console.log("[Farminix DB] Connected to PostgreSQL.");
      return true;
    } finally {
      client.release();
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(
      `[Farminix DB] PostgreSQL connection failed (${message}). Using in-memory fallback store.`
    );
    seedFallback(state);
    state.usePostgres = false;
    return false;
  }
}

export async function isUsingPostgres(): Promise<boolean> {
  const { usePostgres } = await ensureDb();
  return usePostgres;
}

export async function pgQuery<T extends pg.QueryResultRow = pg.QueryResultRow>(
  sql: string,
  params: unknown[] = []
): Promise<{ rows: T[]; rowCount: number }> {
  const state = getDbState();
  await ensureDb();
  if (!state.usePostgres || !state.pool) {
    throw new Error("PostgreSQL is not active.");
  }
  const result = await state.pool.query<T>(sql, params);
  return { rows: result.rows, rowCount: result.rowCount ?? 0 };
}

export async function pgTransaction<T>(
  callback: (client: pg.PoolClient) => Promise<T>
): Promise<T> {
  const state = getDbState();
  await ensureDb();
  if (!state.usePostgres || !state.pool) {
    throw new Error("PostgreSQL is not active.");
  }
  const client = await state.pool.connect();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export function getFallbackStore(): FallbackStore {
  const state = getDbState();
  seedFallback(state);
  return state.fallback;
}

export function parseSiteConfigValue(raw: unknown): SiteConfigDocument {
  if (typeof raw === "string") {
    return JSON.parse(raw) as SiteConfigDocument;
  }
  return raw as SiteConfigDocument;
}

export async function getInventoryRevision(): Promise<number> {
  const { usePostgres, fallback } = await ensureDb();
  if (usePostgres) {
    const res = await pgQuery<{ inventory_revision: number }>(
      "SELECT inventory_revision FROM site_config WHERE key = $1",
      [SITE_CONFIG_KEY]
    );
    return Number(res.rows[0]?.inventory_revision || 0);
  }
  const current = fallback.siteConfig.get(SITE_CONFIG_KEY);
  return current ? current.inventoryRevision : 0;
}

export async function getSiteConfigEntry(): Promise<{
  config: SiteConfigDocument;
  inventoryRevision: number;
}> {
  const { usePostgres, fallback } = await ensureDb();
  if (usePostgres) {
    const res = await pgQuery<{
      config: string | SiteConfigDocument;
      inventory_revision: number;
    }>(
      "SELECT config, inventory_revision FROM site_config WHERE key = $1",
      [SITE_CONFIG_KEY]
    );
    if (res.rowCount > 0) {
      const config = parseSiteConfigValue(res.rows[0].config);
      const rev = Number(res.rows[0].inventory_revision || 0);
      config.inventoryRevision = rev;
      return { config, inventoryRevision: rev };
    }
    const seeded = structuredClone(DEFAULT_INITIAL_CONFIG);
    await pgQuery(
      `INSERT INTO site_config (key, config, inventory_revision, updated_at)
       VALUES ($1, $2, 0, NOW())
       ON CONFLICT (key) DO NOTHING`,
      [SITE_CONFIG_KEY, JSON.stringify(seeded)]
    );
    return { config: seeded, inventoryRevision: 0 };
  }

  const entry = fallback.siteConfig.get(SITE_CONFIG_KEY);
  if (!entry) {
    seedFallback(getDbState());
  }
  const current = fallback.siteConfig.get(SITE_CONFIG_KEY)!;
  const config = structuredClone(current.config);
  config.inventoryRevision = current.inventoryRevision;
  return { config, inventoryRevision: current.inventoryRevision };
}

export async function saveSiteConfigDocument(
  incomingConfig: SiteConfigDocument
): Promise<SiteConfigDocument> {
  const { usePostgres, fallback } = await ensureDb();
  const { razorpayKeySecret: _discardSecret, ...paymentSettings } =
    incomingConfig.checkoutPayment || {};
  void _discardSecret;

  const newRevision = (Number(incomingConfig.inventoryRevision) || 0) + 1;
  const sanitizedConfig: SiteConfigDocument = {
    ...incomingConfig,
    orders: [],
    users: [],
    checkoutPayment: {
      ...paymentSettings,
      paymentMethods: paymentSettings.paymentMethods ?? [],
      ...(paymentSettings.deliveryArea
        ? { deliveryArea: paymentSettings.deliveryArea }
        : {}),
    },
    inventoryRevision: newRevision,
  };

  if (usePostgres) {
    await pgTransaction(async (client) => {
      await client.query(
        `INSERT INTO site_config (key, config, inventory_revision, updated_at)
         VALUES ($1, $2, $3, NOW())
         ON CONFLICT (key) DO UPDATE
         SET config = EXCLUDED.config, inventory_revision = EXCLUDED.inventory_revision, updated_at = NOW()`,
        [SITE_CONFIG_KEY, JSON.stringify(sanitizedConfig), newRevision]
      );

      const productIds: string[] = [];
      for (const prod of sanitizedConfig.products) {
        if (!prod.id || !prod.name) continue;
        const prodId = String(prod.id).slice(0, 100);
        productIds.push(prodId);
        await client.query(
          `INSERT INTO products (id, name, brand, category, weight, price, old_price, discount_percentage, image_url, description, stock_qty, in_stock, enabled, raw_data, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW())
           ON CONFLICT (id) DO UPDATE
           SET name = EXCLUDED.name, brand = EXCLUDED.brand, category = EXCLUDED.category,
               weight = EXCLUDED.weight, price = EXCLUDED.price, old_price = EXCLUDED.old_price,
               discount_percentage = EXCLUDED.discount_percentage, image_url = EXCLUDED.image_url,
               description = EXCLUDED.description, stock_qty = EXCLUDED.stock_qty,
               in_stock = EXCLUDED.in_stock, enabled = EXCLUDED.enabled, raw_data = EXCLUDED.raw_data, updated_at = NOW()`,
          [
            prodId,
            String(prod.name).slice(0, 255),
            String(prod.brand || "Farminix").slice(0, 255),
            String(prod.category || "General").slice(0, 100),
            String(prod.weight || "1 unit").slice(0, 50),
            Number(prod.price) || 0,
            prod.oldPrice ? Number(prod.oldPrice) : null,
            Math.round(Number(prod.discountPercentage) || 0),
            String(prod.image || ""),
            String(prod.description || ""),
            Math.max(0, Math.floor(Number(prod.stockCount) || 0)),
            prod.inStock !== false,
            prod.enabled !== false,
            JSON.stringify(prod),
          ]
        );
      }
      if (productIds.length > 0) {
        await client.query(
          "DELETE FROM products WHERE NOT (id = ANY($1::text[]))",
          [productIds]
        );
      } else {
        await client.query("DELETE FROM products");
      }

      const categoryIds: string[] = [];
      for (const cat of sanitizedConfig.categories || []) {
        if (!cat.id || !cat.name) continue;
        const catId = String(cat.id).slice(0, 100);
        categoryIds.push(catId);
        await client.query(
          `INSERT INTO categories (id, name, image, item_count, enabled)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (id) DO UPDATE
           SET name = EXCLUDED.name, image = EXCLUDED.image, item_count = EXCLUDED.item_count, enabled = EXCLUDED.enabled`,
          [
            catId,
            String(cat.name).slice(0, 255),
            String(cat.image || ""),
            Math.max(0, Math.floor(Number(cat.itemCount) || 0)),
            cat.enabled !== false,
          ]
        );
      }
      if (categoryIds.length > 0) {
        await client.query(
          "DELETE FROM categories WHERE NOT (id = ANY($1::text[]))",
          [categoryIds]
        );
      } else {
        await client.query("DELETE FROM categories");
      }
    });
    return sanitizedConfig;
  }

  fallback.siteConfig.set(SITE_CONFIG_KEY, {
    config: structuredClone(sanitizedConfig),
    inventoryRevision: newRevision,
    updatedAt: new Date(),
  });
  fallback.products.clear();
  for (const prod of sanitizedConfig.products) {
    fallback.products.set(prod.id, structuredClone(prod));
  }
  fallback.categories.clear();
  for (const cat of sanitizedConfig.categories || []) {
    fallback.categories.set(cat.id, structuredClone(cat));
  }
  return sanitizedConfig;
}
