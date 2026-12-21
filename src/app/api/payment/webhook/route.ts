import crypto from "node:crypto";
import { ensureDb, pgQuery } from "@/lib/server/db";
import { jsonNoStore, safeEqual } from "@/lib/server/http";
import { getRazorpayConfig } from "@/lib/server/razorpay";

interface WebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        status?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
        status?: string;
      };
    };
  };
}

export async function POST(req: Request) {
  const { webhookSecret } = getRazorpayConfig();
  if (!webhookSecret) {
    return jsonNoStore(
      { error: "Razorpay webhook secret is not configured." },
      { status: 503 }
    );
  }

  const contentLength = Number(req.headers.get("content-length") || "0");
  if (Number.isFinite(contentLength) && contentLength > 262_144) {
    await req.body?.cancel().catch(() => {});
    return jsonNoStore(
      { error: "Webhook payload too large." },
      { status: 413 }
    );
  }

  const rawBody = await req.text();
  if (rawBody.length > 262_144) {
    return jsonNoStore(
      { error: "Webhook payload too large." },
      { status: 413 }
    );
  }
  const signature = req.headers.get("x-razorpay-signature")?.trim() || "";
  if (!signature) {
    return jsonNoStore(
      { error: "Missing webhook signature." },
      { status: 400 }
    );
  }

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");
  if (!safeEqual(expected, signature)) {
    return jsonNoStore(
      { error: "Invalid webhook signature." },
      { status: 400 }
    );
  }

  let parsed: WebhookPayload;
  try {
    parsed = rawBody ? (JSON.parse(rawBody) as WebhookPayload) : {};
  } catch {
    return jsonNoStore({ error: "Invalid webhook JSON." }, { status: 400 });
  }

  const event = parsed.event || "unknown";
  const rzpOrderId =
    parsed.payload?.payment?.entity?.order_id ||
    parsed.payload?.order?.entity?.id ||
    "";
  const rzpPaymentId = parsed.payload?.payment?.entity?.id || "";

  if (rzpOrderId && (event === "payment.captured" || event === "order.paid")) {
    try {
      const { usePostgres, fallback } = await ensureDb();
      if (usePostgres) {
        await pgQuery(
          `UPDATE orders
           SET status = CASE WHEN status = 'Order Received' THEN 'Confirmed' ELSE status END,
               payment_details = COALESCE(payment_details, '{}'::jsonb) || $1::jsonb,
               updated_at = NOW()
           WHERE payment_details->>'razorpay_order_id' = $2`,
          [
            JSON.stringify({
              webhook_event: event,
              ...(rzpPaymentId ? { razorpay_payment_id: rzpPaymentId } : {}),
              verified_by_webhook: true,
            }),
            rzpOrderId,
          ]
        );
      } else {
        for (const order of fallback.orders.values()) {
          if (order.payment_details?.razorpay_order_id === rzpOrderId) {
            if (order.status === "Order Received") order.status = "Confirmed";
            order.payment_details = {
              ...order.payment_details,
              webhook_event: event,
              ...(rzpPaymentId ? { razorpay_payment_id: rzpPaymentId } : {}),
              verified_by_webhook: true,
            };
            order.updated_at = new Date().toISOString();
          }
        }
      }
    } catch (err) {
      console.error("[RAZORPAY WEBHOOK] Failed to reconcile order:", err);
      return jsonNoStore(
        { error: "Webhook reconciliation failed." },
        { status: 500 }
      );
    }
  }

  console.log(`[RAZORPAY WEBHOOK] Verified event: ${event}`);
  return jsonNoStore({ status: "ok", received: true });
}
