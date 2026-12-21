import crypto from "node:crypto";
import type { DeliveryAddress, Product } from "@/types/farminix";
import { authenticatedCustomer, customerStore } from "./customer-auth";
import {
  sqlCustomerOrder,
  type CustomerOrderView,
  type RawOrderRow,
} from "./customer-order-view";
import {
  ensureDb,
  getSiteConfigEntry,
  parseSiteConfigValue,
  pgQuery,
  pgTransaction,
  SITE_CONFIG_KEY,
  type SiteConfigDocument,
  type StoredOrderRow,
} from "./db";
import { checkDelivery, validDeliveryLocation } from "./delivery-policy";
import {
  allowRateLimit,
  clientIpFromRequest,
  isSameOriginRequest,
  jsonNoStore,
  parseJsonBody,
  safeEqual,
  verifyAdminSession,
} from "./http";
import { computePackPricing } from "@/lib/farminix/utils";
import { createRazorpayClient, getRazorpayConfig } from "./razorpay";

class OutOfStockError extends Error {}

export const VALID_ORDER_STATUSES = [
  "Order Received",
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
] as const;

export interface CartOrderLineInput {
  productId: string;
  quantity: number;
  selectedWeight?: string;
}

export interface ValidatedOrderPricing {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  handlingFee: number;
  finalAmount: number;
  items: Array<{
    product: {
      id: string;
      name: string;
      category: string;
      price: number;
      weight: string;
      image: string;
    };
    quantity: number;
    selectedWeight: string;
  }>;
  requestedQuantities: Map<string, number>;
}

export function resolveOrderDeliveryFee(
  address: Partial<DeliveryAddress> | undefined,
  subtotal: number,
  config: SiteConfigDocument
): { ok: true; fee: number } | { ok: false; status: number; code: string; error: string } {
  if (address && validDeliveryLocation(address.deliveryLocation)) {
    const check = checkDelivery(address, config.checkoutPayment?.deliveryArea);
    if (!check.allowed || check.deliveryFee === null) {
      return {
        ok: false,
        status: check.code === "DELIVERY_NOT_CONFIGURED" ? 503 : 422,
        code: check.code,
        error: check.message,
      };
    }
    return { ok: true, fee: check.deliveryFee };
  }

  const threshold = Number(config.cart?.freeDeliveryThreshold ?? 500);
  const defaultFee = Number(config.cart?.deliveryFee ?? 40);
  return { ok: true, fee: subtotal >= threshold ? 0 : defaultFee };
}

export function validateCartPricing(
  items: CartOrderLineInput[],
  config: SiteConfigDocument,
  address: Partial<DeliveryAddress>,
  couponCode?: string
):
  | { ok: true; data: ValidatedOrderPricing }
  | { ok: false; status: number; code?: string; error: string } {
  if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
    return { ok: false, status: 400, error: "Invalid order items." };
  }

  const requestedQuantities = new Map<string, number>();
  for (const it of items) {
    if (
      !it ||
      typeof it.productId !== "string" ||
      !Number.isInteger(it.quantity) ||
      it.quantity <= 0 ||
      it.quantity > 10000
    ) {
      return {
        ok: false,
        status: 400,
        error: "Invalid product quantity in cart.",
      };
    }
    requestedQuantities.set(
      it.productId,
      (requestedQuantities.get(it.productId) || 0) + it.quantity
    );
  }

  const catalogProducts: Product[] = config.products || [];
  let subtotal = 0;
  const validatedCartItems: ValidatedOrderPricing["items"] = [];

  for (const it of items) {
    const product = catalogProducts.find(
      (p) => p.id === it.productId && p.enabled !== false
    );
    if (!product) {
      return {
        ok: false,
        status: 400,
        error: "Product not found or unavailable.",
      };
    }
    const totalReq = requestedQuantities.get(it.productId) || it.quantity;
    const currentStock = Number(product.stockCount || 0);
    if (!product.inStock || totalReq > currentStock) {
      return {
        ok: false,
        status: 400,
        error: `"${product.name}" is out of stock or requested quantity exceeds available stock.`,
      };
    }
    const selectedWeight =
      typeof it.selectedWeight === "string" && it.selectedWeight.trim()
        ? it.selectedWeight.trim()
        : product.weight;
    const allowedWeights = new Set([
      product.weight,
      ...(Array.isArray(product.weightOptions) ? product.weightOptions : []),
    ]);
    if (!allowedWeights.has(selectedWeight)) {
      return {
        ok: false,
        status: 400,
        error: `Invalid pack size selected for "${product.name}".`,
      };
    }
    const unitPricing = computePackPricing(product, selectedWeight);
    if (!Number.isFinite(unitPricing.price) || unitPricing.price <= 0) {
      return {
        ok: false,
        status: 400,
        error: `"${product.name}" is currently unavailable for ordering.`,
      };
    }
    subtotal += unitPricing.price * it.quantity;
    validatedCartItems.push({
      product: {
        id: product.id,
        name: product.name,
        category: product.category,
        price: unitPricing.price,
        weight: product.weight,
        image: product.image,
      },
      quantity: it.quantity,
      selectedWeight,
    });
  }
  subtotal = Math.round(subtotal * 100) / 100;

  let discount = 0;
  if (
    couponCode &&
    config.cart?.couponsEnabled !== false &&
    Array.isArray(config.cart?.coupons)
  ) {
    const coupon = config.cart.coupons.find(
      (c) =>
        c.enabled &&
        c.code.toUpperCase() === couponCode.trim().toUpperCase() &&
        (!c.expiresAt || Date.parse(c.expiresAt) > Date.now())
    );
    if (coupon && subtotal >= (coupon.minimumSpend || 0)) {
      const restrictedIds =
        Array.isArray(coupon.productIds) && coupon.productIds.length > 0
          ? new Set(coupon.productIds)
          : null;
      const eligibleSubtotal = restrictedIds
        ? validatedCartItems.reduce(
            (sum, item) =>
              restrictedIds.has(item.product.id)
                ? sum + item.product.price * item.quantity
                : sum,
            0
          )
        : subtotal;
      if (eligibleSubtotal > 0) {
        discount = Math.round(
          (eligibleSubtotal * Math.min(100, Math.max(0, coupon.discountPercentage))) / 100
        );
      }
    }
  }

  const delivery = resolveOrderDeliveryFee(address, subtotal, config);
  if (!delivery.ok) {
    return delivery;
  }

  const handlingFee = Number(config.cart?.handlingFee || 0);
  const finalAmount = Math.max(0, subtotal - discount + delivery.fee + handlingFee);

  return {
    ok: true,
    data: {
      subtotal,
      discount,
      deliveryFee: delivery.fee,
      handlingFee,
      finalAmount,
      items: validatedCartItems,
      requestedQuantities,
    },
  };
}

export async function findOrderByRequestId(
  requestId: string
): Promise<RawOrderRow | null> {
  const { usePostgres, fallback } = await ensureDb();
  if (usePostgres) {
    const res = await pgQuery<RawOrderRow>(
      "SELECT * FROM orders WHERE request_id = $1",
      [requestId]
    );
    return res.rows[0] ?? null;
  }
  for (const row of fallback.orders.values()) {
    if (row.request_id === requestId) return row;
  }
  return null;
}

export async function listAllOrdersAdmin(): Promise<{
  orders: CustomerOrderView[];
  products: Product[];
  inventoryRevision: number;
}> {
  const { usePostgres, fallback } = await ensureDb();
  const { config, inventoryRevision } = await getSiteConfigEntry();

  if (usePostgres) {
    const res = await pgQuery<RawOrderRow>(
      "SELECT * FROM orders ORDER BY created_at DESC LIMIT 500"
    );
    return {
      orders: res.rows.map(sqlCustomerOrder),
      products: config.products || [],
      inventoryRevision,
    };
  }

  const list = Array.from(fallback.orders.values())
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, 500)
    .map(sqlCustomerOrder);
  return { orders: list, products: config.products || [], inventoryRevision };
}

export async function updateOrderStatusAdmin(
  id: string,
  status: string
): Promise<CustomerOrderView | null> {
  const { usePostgres, fallback } = await ensureDb();
  if (usePostgres) {
    const res = await pgQuery<RawOrderRow>(
      "UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
      [status, id]
    );
    return res.rows[0] ? sqlCustomerOrder(res.rows[0]) : null;
  }
  const existing = fallback.orders.get(id);
  if (!existing) return null;
  existing.status = status;
  existing.updated_at = new Date().toISOString();
  return sqlCustomerOrder(existing);
}

export async function handleOrdersRoute(req: Request) {
  if (!isSameOriginRequest(req)) {
    return jsonNoStore(
      { error: "Please use the Farminix website to manage orders." },
      { status: 403 }
    );
  }

  if (req.method === "GET") {
    if (!verifyAdminSession(req)) {
      return jsonNoStore(
        { error: "Admin authentication required or session expired." },
        { status: 401 }
      );
    }
    try {
      return jsonNoStore(await listAllOrdersAdmin());
    } catch (err) {
      console.error("[GET /api/site-config/orders]", err);
      return jsonNoStore(
        { error: "Failed to retrieve orders." },
        { status: 500 }
      );
    }
  }

  if (req.method === "PATCH") {
    if (!verifyAdminSession(req)) {
      return jsonNoStore(
        { error: "Admin authentication required or session expired." },
        { status: 401 }
      );
    }
    const body = await parseJsonBody(req);
    const id = body?.id;
    const status = body?.status;
    if (
      typeof id !== "string" ||
      !id ||
      typeof status !== "string" ||
      !(VALID_ORDER_STATUSES as readonly string[]).includes(status)
    ) {
      return jsonNoStore(
        { error: "Valid order ID and status are required." },
        { status: 400 }
      );
    }
    try {
      const updated = await updateOrderStatusAdmin(id, status);
      if (!updated) {
        return jsonNoStore({ error: "Order not found." }, { status: 404 });
      }
      console.info("[AUDIT] order_status_updated", { orderId: id, status });
      return jsonNoStore({ order: updated });
    } catch (err) {
      console.error("[PATCH /api/site-config/orders]", err);
      return jsonNoStore(
        { error: "Failed to update order status." },
        { status: 500 }
      );
    }
  }

  if (req.method === "POST") {
    try {
      const customer = await authenticatedCustomer(req);
      if (!customer) {
        return jsonNoStore(
          {
            code: "LOGIN_REQUIRED",
            error: "Please log in before placing an order.",
          },
          { status: 401 }
        );
      }

      if (
        !allowRateLimit(
          "order-create",
          `${clientIpFromRequest(req)}:${customer.id}`,
          15,
          600_000
        )
      ) {
        return jsonNoStore(
          { error: "Too many order attempts. Please wait a few minutes and try again." },
          { status: 429 }
        );
      }

      const body = await parseJsonBody(req);
      if (!body) {
        return jsonNoStore(
          { error: "Invalid order request payload." },
          { status: 400 }
        );
      }

      const requestId = body.requestId;
      const items = body.items as CartOrderLineInput[] | undefined;
      const address = body.address as Partial<DeliveryAddress> | undefined;
      const payment = body.payment as Record<string, unknown> | undefined;
      const couponCode =
        typeof body.couponCode === "string" ? body.couponCode : undefined;
      const expectedAmount = Number(body.expectedAmount);

      if (
        typeof requestId !== "string" ||
        !requestId.trim() ||
        requestId.length > 100 ||
        !Array.isArray(items) ||
        items.length === 0 ||
        !address ||
        !payment
      ) {
        return jsonNoStore(
          { error: "Invalid order request payload." },
          { status: 400 }
        );
      }

      const requiredFields: Array<keyof DeliveryAddress> = [
        "name",
        "street",
        "city",
        "state",
        "pincode",
        "phone",
      ];
      for (const field of requiredFields) {
        const value = address[field];
        if (typeof value !== "string" || !value.trim()) {
          return jsonNoStore(
            { error: `Please provide a valid ${field} in delivery address.` },
            { status: 400 }
          );
        }
      }

      const cleanPincode = String(address.pincode).trim();
      if (!/^\d{6}$/.test(cleanPincode)) {
        return jsonNoStore(
          { error: "Enter a valid 6-digit postal pincode." },
          { status: 400 }
        );
      }

      const cleanPhone = String(address.phone).replace(/\D/g, "");
      if (cleanPhone.length < 10 || cleanPhone.length > 15) {
        return jsonNoStore(
          { error: "Enter a valid 10 to 15 digit mobile phone number." },
          { status: 400 }
        );
      }

      // Idempotency check
      const existing = await findOrderByRequestId(requestId.trim());
      if (existing) {
        if (existing.user_id !== customer.id) {
          return jsonNoStore(
            { error: "This order request belongs to another account." },
            { status: 409 }
          );
        }
        return jsonNoStore({ order: sqlCustomerOrder(existing) });
      }

      const method = String(payment.method || "COD").toUpperCase();
      if (method !== "COD" && method !== "RAZORPAY") {
        return jsonNoStore(
          { error: "Unsupported payment method." },
          { status: 400 }
        );
      }

      const rzp = getRazorpayConfig();
      if (method === "RAZORPAY") {
        const orderId = String(payment.razorpay_order_id || "");
        const paymentId = String(payment.razorpay_payment_id || "");
        const signature = String(payment.razorpay_signature || "");
        if (!orderId || !paymentId || !signature) {
          return jsonNoStore(
            { error: "Razorpay payment confirmation details are missing." },
            { status: 400 }
          );
        }
        const owner = await customerStore.getPaymentOrderOwner(orderId);
        if (owner !== customer.id) {
          return jsonNoStore(
            { error: "This payment belongs to another account." },
            { status: 403 }
          );
        }
        if (!rzp.keySecret) {
          return jsonNoStore(
            {
              error:
                "Payment verification is unavailable. Please contact support.",
            },
            { status: 503 }
          );
        }
        const expectedSig = crypto
          .createHmac("sha256", rzp.keySecret)
          .update(`${orderId}|${paymentId}`)
          .digest("hex");
        if (!safeEqual(expectedSig, signature)) {
          return jsonNoStore(
            { error: "Razorpay payment signature mismatch." },
            { status: 400 }
          );
        }
      }

      const { config, inventoryRevision } = await getSiteConfigEntry();
      const pricingResult = validateCartPricing(
        items,
        config,
        address,
        couponCode
      );
      if (!pricingResult.ok) {
        return jsonNoStore(
          { code: pricingResult.code, error: pricingResult.error },
          { status: pricingResult.status }
        );
      }
      const pricing = pricingResult.data;

      if (
        !Number.isFinite(expectedAmount) ||
        Math.round(expectedAmount * 100) !==
          Math.round(pricing.finalAmount * 100)
      ) {
        return jsonNoStore(
          {
            error:
              "Order total mismatch due to price or fee changes. Please refresh checkout.",
          },
          { status: 409 }
        );
      }

      if (method === "RAZORPAY") {
        const client = createRazorpayClient();
        if (!client) {
          return jsonNoStore(
            {
              error:
                "Payment verification is unavailable. Please contact support.",
            },
            { status: 503 }
          );
        }
        const verified = await client.payments.fetch(
          String(payment.razorpay_payment_id)
        );
        if (
          verified.order_id !== String(payment.razorpay_order_id) ||
          !["authorized", "captured"].includes(verified.status) ||
          verified.currency !== "INR" ||
          Number(verified.amount) !== Math.round(pricing.finalAmount * 100)
        ) {
          return jsonNoStore(
            {
              error:
                "The payment does not match the order and delivery charges. Please contact support with your payment reference.",
            },
            { status: 409 }
          );
        }
      }

      const cleanAddress: DeliveryAddress = {
        id:
          typeof address.id === "string" && address.id.trim()
            ? address.id.trim()
            : `addr-${Date.now().toString(36)}`,
        name: String(address.name).trim(),
        phone: cleanPhone,
        street: String(address.street).trim(),
        city: String(address.city).trim(),
        state: String(address.state).trim(),
        pincode: cleanPincode,
        isDefault: Boolean(address.isDefault),
        ...(validDeliveryLocation(address.deliveryLocation)
          ? {
              deliveryLocation: {
                lat: address.deliveryLocation.lat,
                lng: address.deliveryLocation.lng,
              },
            }
          : {}),
      };

      const orderId = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;
      const nowIso = new Date().toISOString();
      const deliverySlot =
        typeof body.deliverySlot === "string" && body.deliverySlot.trim()
          ? body.deliverySlot.trim().slice(0, 100)
          : "Scheduled Guntur Delivery";

      const { usePostgres, fallback } = await ensureDb();
      if (usePostgres) {
        await pgTransaction(async (client) => {
          const cfgRes = await client.query<{
            config: string | SiteConfigDocument;
            inventory_revision: number;
          }>(
            "SELECT config, inventory_revision FROM site_config WHERE key = $1 FOR UPDATE",
            [SITE_CONFIG_KEY]
          );
          if ((cfgRes.rowCount ?? 0) === 0 || !cfgRes.rows[0]) {
            throw new OutOfStockError(
              "Store inventory is temporarily unavailable. Please try again."
            );
          }
          const liveConfig = parseSiteConfigValue(cfgRes.rows[0].config);
          for (const [prodId, qty] of pricing.requestedQuantities.entries()) {
            const liveProd = (liveConfig.products || []).find((p) => p.id === prodId);
            if (
              !liveProd ||
              liveProd.enabled === false ||
              !liveProd.inStock ||
              Number(liveProd.stockCount || 0) < qty
            ) {
              throw new OutOfStockError(
                `"${liveProd?.name || "Item"}" is out of stock or has insufficient quantity.`
              );
            }
          }
          for (const [prodId, qty] of pricing.requestedQuantities.entries()) {
            const updRes = await client.query(
              `UPDATE products
               SET stock_qty = stock_qty - $1,
                   in_stock = ((stock_qty - $1) > 0),
                   updated_at = NOW()
               WHERE id = $2 AND stock_qty >= $1`,
              [qty, prodId]
            );
            if ((updRes.rowCount ?? 0) !== 1) {
              const liveProd = (liveConfig.products || []).find((p) => p.id === prodId);
              throw new OutOfStockError(
                `"${liveProd?.name || "Item"}" went out of stock. Please update your cart.`
              );
            }
          }
          for (const prod of liveConfig.products || []) {
            const qty = pricing.requestedQuantities.get(prod.id);
            if (qty) {
              prod.stockCount = Math.max(0, Number(prod.stockCount || 0) - qty);
              prod.inStock = prod.stockCount > 0;
            }
          }
          const nextRev = Number(cfgRes.rows[0].inventory_revision || 0) + 1;
          liveConfig.inventoryRevision = nextRev;
          await client.query(
            "UPDATE site_config SET config = $1, inventory_revision = $2, updated_at = NOW() WHERE key = $3",
            [JSON.stringify(liveConfig), nextRev, SITE_CONFIG_KEY]
          );

          await client.query(
            `INSERT INTO orders (id, request_id, customer_name, customer_phone, customer_email, delivery_address, items, total_amount, discount_amount, delivery_fee, handling_fee, final_amount, coupon_code, status, estimated_time, payment_method, payment_details, user_id, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, NOW(), NOW())`,
            [
              orderId,
              requestId.trim(),
              cleanAddress.name,
              cleanPhone,
              customer.email,
              JSON.stringify(cleanAddress),
              JSON.stringify(pricing.items),
              pricing.subtotal,
              pricing.discount,
              pricing.deliveryFee,
              pricing.handlingFee,
              pricing.finalAmount,
              couponCode || null,
              "Order Received",
              deliverySlot,
              method,
              method === "RAZORPAY" ? JSON.stringify(payment) : null,
              customer.id,
            ]
          );

          for (const it of pricing.items) {
            await client.query(
              `INSERT INTO order_items (order_id, product_id, product_name, quantity, price, weight)
               VALUES ($1, $2, $3, $4, $5, $6)`,
              [
                orderId,
                it.product.id,
                it.product.name,
                it.quantity,
                it.product.price,
                it.selectedWeight,
              ]
            );
          }
        });
      } else {
        // Fallback atomic update
        const cfgEntry = fallback.siteConfig.get(SITE_CONFIG_KEY);
        if (!cfgEntry) {
          throw new OutOfStockError(
            "Store inventory is temporarily unavailable. Please try again."
          );
        }
        for (const [prodId, qty] of pricing.requestedQuantities.entries()) {
          const liveProd = (cfgEntry.config.products || []).find((p) => p.id === prodId);
          if (
            !liveProd ||
            liveProd.enabled === false ||
            !liveProd.inStock ||
            Number(liveProd.stockCount || 0) < qty
          ) {
            throw new OutOfStockError(
              `"${liveProd?.name || "Item"}" is out of stock or has insufficient quantity.`
            );
          }
        }
        for (const prod of cfgEntry.config.products || []) {
          const qty = pricing.requestedQuantities.get(prod.id);
          if (qty) {
            prod.stockCount = Math.max(0, Number(prod.stockCount || 0) - qty);
            prod.inStock = prod.stockCount > 0;
            fallback.products.set(prod.id, structuredClone(prod));
          }
        }
        cfgEntry.inventoryRevision = Math.max(inventoryRevision, cfgEntry.inventoryRevision) + 1;
        cfgEntry.config.inventoryRevision = cfgEntry.inventoryRevision;
        cfgEntry.updatedAt = new Date();
        const stored: StoredOrderRow = {
          id: orderId,
          request_id: requestId.trim(),
          user_id: customer.id,
          customer_name: cleanAddress.name,
          customer_phone: cleanPhone,
          customer_email: customer.email,
          delivery_address: cleanAddress,
          items: pricing.items,
          total_amount: pricing.subtotal,
          discount_amount: pricing.discount,
          delivery_fee: pricing.deliveryFee,
          handling_fee: pricing.handlingFee,
          final_amount: pricing.finalAmount,
          coupon_code: couponCode || null,
          status: "Order Received",
          estimated_time: deliverySlot,
          payment_method: method,
          payment_details: method === "RAZORPAY" ? payment : null,
          created_at: nowIso,
          updated_at: nowIso,
        };
        fallback.orders.set(orderId, stored);
      }

      return jsonNoStore(
        {
          order: sqlCustomerOrder({
            id: orderId,
            user_id: customer.id,
            created_at: nowIso,
            items: pricing.items,
            total_amount: pricing.subtotal,
            discount_amount: pricing.discount,
            delivery_fee: pricing.deliveryFee,
            handling_fee: pricing.handlingFee,
            final_amount: pricing.finalAmount,
            status: "Order Received",
            delivery_address: cleanAddress as unknown as Record<string, unknown>,
            payment_method: method,
            coupon_code: couponCode || null,
            estimated_time: deliverySlot,
          }),
        },
        { status: 201 }
      );
    } catch (err) {
      if (err instanceof OutOfStockError) {
        return jsonNoStore(
          { code: "OUT_OF_STOCK", error: err.message },
          { status: 409 }
        );
      }
      console.error("[POST /api/site-config/orders]", err);
      return jsonNoStore(
        { error: "Failed to place order. Please try again." },
        { status: 500 }
      );
    }
  }

  return jsonNoStore({ error: "Method not allowed." }, { status: 405 });
}
