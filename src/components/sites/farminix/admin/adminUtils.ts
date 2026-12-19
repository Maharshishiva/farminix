export function formatMoney(amount: number): string {
  return `₹${Math.round(Number(amount) || 0).toLocaleString("en-IN")}`;
}

export function formatMoneyExact(amount: number): string {
  const value = Number(amount) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export function shortOrderLabel(id: string): string {
  return id.length > 18 ? `${id.slice(0, 11)}…${id.slice(-4)}` : id;
}

export function isPendingOrderStatus(status: string): boolean {
  return status !== "Delivered" && status !== "Cancelled";
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
) {
  const escapeCell = (value: string | number | boolean | null | undefined) => {
    const str = String(value ?? "");
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCell).join(","))
    .join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getStatusTone(
  status: string
): "purple" | "green" | "blue" | "amber" | "rose" | "slate" {
  switch (status) {
    case "Delivered":
    case "resolved":
      return "green";
    case "Cancelled":
      return "rose";
    case "Shipped":
    case "Out for Delivery":
      return "blue";
    case "Packed":
    case "in-progress":
      return "amber";
    case "Order Received":
    case "Confirmed":
    case "new":
      return "purple";
    default:
      return "slate";
  }
}

export function generateCouponCode(length = 8): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "FMX";
  for (let i = result.length; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}
