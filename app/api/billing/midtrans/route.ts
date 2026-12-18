import { eq } from "drizzle-orm";
import { db } from "@/db";
import { billingInvoices, paymentEvents } from "@/db/schema";
import { syncInvoice } from "@/lib/billing-sync";
import { isMidtransConfigured, verifySignature } from "@/lib/midtrans";

export async function POST(request: Request) {
  if (!isMidtransConfigured()) return new Response("Midtrans belum dikonfigurasi", { status: 503 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || !verifySignature(body)) {
    return new Response("Signature tidak valid", { status: 403 });
  }

  const orderId = String(body.order_id);
  await db.insert(paymentEvents).values({
    orderId,
    transactionStatus: String(body.transaction_status ?? ""),
    payload: JSON.stringify(body).slice(0, 10_000),
    receivedAt: new Date().toISOString(),
  });

  const [invoice] = await db.select().from(billingInvoices).where(eq(billingInvoices.id, orderId));
  if (invoice) await syncInvoice(invoice);

  return Response.json({ ok: true });
}
