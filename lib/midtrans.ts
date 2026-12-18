import { createHash, timingSafeEqual } from "node:crypto";

const isProduction = () => process.env.MIDTRANS_IS_PRODUCTION === "true";
const snapUrl = () =>
  isProduction() ? "https://app.midtrans.com/snap/v1/transactions" : "https://app.sandbox.midtrans.com/snap/v1/transactions";
const apiUrl = () => (isProduction() ? "https://api.midtrans.com" : "https://api.sandbox.midtrans.com");

export const isMidtransConfigured = () => Boolean(process.env.MIDTRANS_SERVER_KEY);

function serverKey() {
  const key = process.env.MIDTRANS_SERVER_KEY;
  if (!key) throw new Error("MIDTRANS_SERVER_KEY belum diisi.");
  return key;
}

const headers = () => ({
  Accept: "application/json",
  "Content-Type": "application/json",
  Authorization: `Basic ${Buffer.from(`${serverKey()}:`).toString("base64")}`,
});

export type SnapInput = {
  orderId: string;
  amount: number;
  item: { id: string; name: string; price: number; quantity: number };
  customer: { name: string; email: string };
  finishUrl: string;
  expiryHours: number;
};

export async function createSnapTransaction(input: SnapInput): Promise<{ token: string; redirectUrl: string }> {
  const res = await fetch(snapUrl(), {
    method: "POST",
    headers: headers(),
    signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({
      transaction_details: { order_id: input.orderId, gross_amount: input.amount },
      item_details: [input.item],
      customer_details: { first_name: input.customer.name, email: input.customer.email },
      callbacks: { finish: input.finishUrl },
      expiry: { unit: "hours", duration: input.expiryHours },
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.redirect_url) {
    throw new Error(`Midtrans menolak transaksi (${res.status}): ${JSON.stringify(body.error_messages ?? body)}`);
  }
  return { token: body.token, redirectUrl: body.redirect_url };
}

export type MidtransStatus = {
  order_id: string;
  status_code: string;
  gross_amount: string;
  transaction_status: string;
  fraud_status?: string;
};

export async function getTransactionStatus(orderId: string): Promise<MidtransStatus | null> {
  const res = await fetch(`${apiUrl()}/v2/${encodeURIComponent(orderId)}/status`, {
    headers: headers(),
    signal: AbortSignal.timeout(15_000),
  });
  const body = await res.json().catch(() => ({}));
  if (body.status_code === "404" || res.status === 404) return null;
  if (!res.ok || !body.transaction_status) throw new Error(`Gagal cek status Midtrans (${res.status}).`);
  return body as MidtransStatus;
}

export function verifySignature(
  n: { order_id?: unknown; status_code?: unknown; gross_amount?: unknown; signature_key?: unknown },
  key = serverKey(),
) {
  if (typeof n.signature_key !== "string") return false;
  const expected = createHash("sha512").update(`${n.order_id}${n.status_code}${n.gross_amount}${key}`).digest("hex");
  const given = Buffer.from(n.signature_key, "utf8");
  return given.length === expected.length && timingSafeEqual(given, Buffer.from(expected, "utf8"));
}

export type Outcome = "paid" | "pending" | "failed";

export function paymentOutcome(status: { transaction_status: string; fraud_status?: string }): Outcome {
  const fraud = status.fraud_status?.toLowerCase();
  switch (status.transaction_status) {
    case "settlement":
      return "paid";
    case "capture":
      return !fraud || fraud === "accept" ? "paid" : "pending";
    case "deny":
    case "cancel":
    case "expire":
    case "failure":
      return "failed";
    default:
      return "pending";
  }
}
