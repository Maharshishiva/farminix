import crypto from "node:crypto";
import { jsonNoStore, safeEqual } from "@/lib/server/http";
import { getRazorpayConfig } from "@/lib/server/razorpay";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";
  const { webhookSecret } = getRazorpayConfig();

  if (webhookSecret && signature) {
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
  }

  try {
    const parsed = rawBody ? (JSON.parse(rawBody) as { event?: string }) : {};
    console.log(`[RAZORPAY WEBHOOK] Received event: ${parsed.event ?? "unknown"}`);
  } catch {
    return jsonNoStore({ error: "Invalid webhook JSON." }, { status: 400 });
  }

  return jsonNoStore({ status: "ok", received: true });
}
