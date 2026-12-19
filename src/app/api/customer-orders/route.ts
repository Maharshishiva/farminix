import { listOrdersForCustomer } from "@/lib/server/admin-users";
import { authenticatedCustomer } from "@/lib/server/customer-auth";
import { isSameOriginRequest, jsonNoStore } from "@/lib/server/http";

export async function GET(req: Request) {
  if (!isSameOriginRequest(req)) {
    return jsonNoStore(
      { error: "Please use the Farminix website to view orders." },
      { status: 403 }
    );
  }
  try {
    const customer = await authenticatedCustomer(req);
    if (!customer) {
      return jsonNoStore(
        {
          code: "LOGIN_REQUIRED",
          error: "Please log in to view your order history.",
        },
        { status: 401 }
      );
    }
    const url = new URL(req.url);
    const offset = Number(url.searchParams.get("cursor") || 0);
    if (!Number.isInteger(offset) || offset < 0 || offset > 100000) {
      return jsonNoStore(
        { error: "Invalid order-history page." },
        { status: 400 }
      );
    }
    return jsonNoStore(await listOrdersForCustomer(customer.id, offset));
  } catch (err) {
    console.error("[GET /api/customer-orders]", err);
    return jsonNoStore(
      { error: "Unable to load your order history. Please try again." },
      { status: 503 }
    );
  }
}
