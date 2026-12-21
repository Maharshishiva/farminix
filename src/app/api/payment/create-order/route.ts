import type { DeliveryAddress } from "@/types/farminix";
import { authenticatedCustomer, customerStore } from "@/lib/server/customer-auth";
import { getSiteConfigEntry } from "@/lib/server/db";
import {
  allowRateLimit,
  clientIpFromRequest,
  isSameOriginRequest,
  jsonNoStore,
  parseJsonBody,
} from "@/lib/server/http";
import { validateCartPricing, type CartOrderLineInput } from "@/lib/server/orders";
import { createRazorpayClient, getRazorpayConfig } from "@/lib/server/razorpay";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return jsonNoStore(
      { error: "Please use the Farminix website to pay." },
      { status: 403 }
    );
  }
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
    !allowRateLimit("rzp-create-order", `${clientIpFromRequest(req)}:${customer.id}`, 15, 600_000)
  ) {
    return jsonNoStore(
      { error: "Too many payment attempts. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  const body = await parseJsonBody(req);
  if (!body) {
    return jsonNoStore({ error: "Invalid payment request." }, { status: 400 });
  }

  const currency = typeof body.currency === "string" ? body.currency : "INR";
  const amount = Number(body.amount);
  const receipt = typeof body.receipt === "string" ? body.receipt : undefined;
  const cart = body.cart as CartOrderLineInput[] | undefined;
  const couponCode =
    typeof body.couponCode === "string" ? body.couponCode : undefined;
  const address = (body.address || {}) as Partial<DeliveryAddress>;

  if (currency !== "INR" || !Array.isArray(cart) || cart.length === 0) {
    return jsonNoStore(
      { error: "A valid cart and INR payment are required." },
      { status: 400 }
    );
  }

  try {
    const { config } = await getSiteConfigEntry();
    const pricingResult = validateCartPricing(
      cart,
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

    const validatedPaise = Math.round(pricingResult.data.finalAmount * 100);
    if (
      !Number.isFinite(validatedPaise) ||
      validatedPaise <= 0 ||
      Math.round(amount * 100) !== validatedPaise
    ) {
      return jsonNoStore(
        {
          error:
            "Order prices or delivery charges changed. Refresh checkout before paying.",
        },
        { status: 409 }
      );
    }

    const client = createRazorpayClient();
    const { keyId } = getRazorpayConfig();
    if (!client) {
      return jsonNoStore(
        {
          success: false,
          error: "Online payments are not configured.",
        },
        { status: 503 }
      );
    }

    const rawNotes = body.notes;
    const sanitizedNotes: Record<string, string> = {};
    if (rawNotes && typeof rawNotes === "object" && !Array.isArray(rawNotes)) {
      for (const [k, v] of Object.entries(rawNotes)) {
        if (!k || v === undefined || v === null) continue;
        const cleanKey = k.replace(/[^\w\s-]/g, "").trim().slice(0, 30);
        const cleanVal = String(v)
          .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "")
          .replace(/[\u0000-\u001F\u007F-\u009F]/g, "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 250);
        if (cleanKey) sanitizedNotes[cleanKey] = cleanVal;
      }
    }

    const safeReceipt = (receipt || `farminix_${Date.now()}`)
      .replace(/[^\w-]/g, "")
      .slice(0, 40);
    const order = await client.orders.create({
      amount: validatedPaise,
      currency: "INR",
      receipt: safeReceipt || `farminix_${Date.now()}`,
      notes: { ...sanitizedNotes, customer_id: customer.id },
    });

    await customerStore.recordPaymentOrder(order.id, customer.id);

    return jsonNoStore({
      success: true,
      order,
      keyId,
    });
  } catch (err) {
    console.error("[POST /api/payment/create-order]", err);
    return jsonNoStore(
      { success: false, error: "Failed to create Razorpay order. Please try again." },
      { status: 500 }
    );
  }
}
