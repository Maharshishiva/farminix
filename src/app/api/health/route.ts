import { isUsingPostgres } from "@/lib/server/db";
import { jsonNoStore } from "@/lib/server/http";
import { getRazorpayConfig } from "@/lib/server/razorpay";

export async function GET() {
  const usingPg = await isUsingPostgres();
  const rzp = getRazorpayConfig();
  return jsonNoStore({
    status: "ok",
    timestamp: new Date().toISOString(),
    database: usingPg ? "PostgreSQL (Connected)" : "Fallback Store (Active)",
    razorpayConfigured: rzp.isConfigured,
  });
}
