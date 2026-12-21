import crypto from "node:crypto";
import {
  isSameOriginRequest,
  jsonNoStore,
  parseJsonBody,
  safeEqual,
} from "@/lib/server/http";
import { getRazorpayConfig } from "@/lib/server/razorpay";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return jsonNoStore(
      { success: false, error: "Please use the Farminix website to verify payments." },
      { status: 403 }
    );
  }

  const body = await parseJsonBody(req);
  if (!body) {
    return jsonNoStore(
      { success: false, error: "Invalid payload." },
      { status: 400 }
    );
  }

  const orderId = String(body.razorpay_order_id || "").trim();
  const paymentId = String(body.razorpay_payment_id || "").trim();
  const signature = String(body.razorpay_signature || "").trim();

  if (!orderId || !paymentId || !signature) {
    return jsonNoStore(
      {
        success: false,
        verified: false,
        error: "Missing razorpay_order_id, razorpay_payment_id, or razorpay_signature.",
      },
      { status: 400 }
    );
  }

  const { keySecret } = getRazorpayConfig();
  if (!keySecret) {
    return jsonNoStore(
      {
        success: false,
        error: "Razorpay secret key not configured on server.",
      },
      { status: 503 }
    );
  }

  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  if (!safeEqual(expected, signature)) {
    return jsonNoStore(
      {
        success: false,
        verified: false,
        error: "Payment signature verification failed.",
      },
      { status: 400 }
    );
  }

  return jsonNoStore({
    success: true,
    verified: true,
    paymentId,
    orderId,
  });
}
