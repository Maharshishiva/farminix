import { jsonNoStore } from "@/lib/server/http";
import { getRazorpayConfig } from "@/lib/server/razorpay";

export async function GET() {
  const { keyId, isConfigured } = getRazorpayConfig();
  return jsonNoStore({
    success: true,
    keyId,
    isConfigured,
  });
}
