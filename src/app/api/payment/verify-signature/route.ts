import crypto from "node:crypto";
import { jsonNoStore, parseJsonBody, safeEqual } from "@/lib/server/http";
import { getRazorpayConfig } from "@/lib/server/razorpay";

export async function POST(req: Request) {
  const body = await parseJsonBody(req);
  if (!body) {
    return jsonNoStore(
      { success: false, error: "Invalid payload." },
      { status: 400 }
    );
  }

  const orderId = String(body.razorpay_order_id || "");
  const paymentId = String(body.razorpay_payment_id || "");
  const signature = String(body.razorpay_signature || "");

  if (!paymentId) {
    return jsonNoStore(
      { success: false, error: "Missing razorpay_payment_id" },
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
      { status: 500 }
    );
  }

  if (orderId && signature) {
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
  }

  return jsonNoStore({
    success: true,
    verified: true,
    paymentId,
    orderId,
  });
}
