import type { DeliveryAddress } from "@/types/farminix";

export interface CustomerOrderView {
  id: string;
  customerId: string | null;
  date: string;
  createdAt: string;
  items: unknown[];
  totalAmount: number;
  discount: number;
  deliveryFee: number;
  handlingFee: number;
  finalAmount: number;
  status: string;
  deliveryAddress: DeliveryAddress | Record<string, unknown>;
  paymentMethod: string;
  couponCode?: string;
  estimatedTime: string;
  deliverySlot?: string;
}

export interface RawOrderRow {
  id: string;
  user_id?: string | null;
  created_at: string | Date;
  items: string | unknown[];
  total_amount: string | number;
  discount_amount?: string | number | null;
  delivery_fee?: string | number | null;
  handling_fee?: string | number | null;
  final_amount: string | number;
  status: string;
  delivery_address: string | DeliveryAddress | Record<string, unknown>;
  payment_method: string;
  coupon_code?: string | null;
  estimated_time?: string | null;
}

export function sqlCustomerOrder(row: RawOrderRow): CustomerOrderView {
  const createdAt = new Date(row.created_at).toISOString();
  const paymentMethod =
    row.payment_method === "COD"
      ? "Cash on Delivery (COD)"
      : row.payment_method === "RAZORPAY"
        ? "Razorpay Online"
        : row.payment_method;
  const estimatedTime = row.estimated_time || "Awaiting dispatch";

  return {
    id: row.id,
    customerId: row.user_id ?? null,
    date: createdAt,
    createdAt,
    items: typeof row.items === "string" ? JSON.parse(row.items) : row.items,
    totalAmount: Number(row.total_amount),
    discount: Number(row.discount_amount || 0),
    deliveryFee: Number(row.delivery_fee || 0),
    handlingFee: Number(row.handling_fee || 0),
    finalAmount: Number(row.final_amount),
    status: row.status,
    deliveryAddress:
      typeof row.delivery_address === "string"
        ? JSON.parse(row.delivery_address)
        : row.delivery_address,
    paymentMethod,
    couponCode: row.coupon_code || undefined,
    estimatedTime,
    deliverySlot: estimatedTime,
  };
}
