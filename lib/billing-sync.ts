import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { billingInvoices, companies, type BillingInvoice } from "@/db/schema";
import { getTransactionStatus, paymentOutcome } from "@/lib/midtrans";

export function listInvoices(companyId: number) {
  return db
    .select()
    .from(billingInvoices)
    .where(eq(billingInvoices.companyId, companyId))
    .orderBy(desc(billingInvoices.createdAt))
    .limit(24);
}

async function markExpired(id: string) {
  await db
    .update(billingInvoices)
    .set({ status: "expired" })
    .where(and(eq(billingInvoices.id, id), eq(billingInvoices.status, "pending")));
}

export async function markPaid(id: string, paidAt = new Date().toISOString()) {
  await db.transaction(async (tx) => {
    const [invoice] = await tx
      .update(billingInvoices)
      .set({ status: "paid", paidAt })
      .where(and(eq(billingInvoices.id, id), inArray(billingInvoices.status, ["pending", "expired"])))
      .returning({ companyId: billingInvoices.companyId, periodEnd: billingInvoices.periodEnd });
    if (!invoice) return;
    const [company] = await tx
      .select({ paidUntil: companies.paidUntil })
      .from(companies)
      .where(eq(companies.id, invoice.companyId));
    if (!company.paidUntil || company.paidUntil < invoice.periodEnd) {
      await tx.update(companies).set({ paidUntil: invoice.periodEnd }).where(eq(companies.id, invoice.companyId));
    }
  });
}

export async function syncInvoice(invoice: BillingInvoice) {
  if (invoice.status === "paid") return;

  const pastExpiry = new Date(invoice.expiresAt) < new Date();
  const status = await getTransactionStatus(invoice.id);
  if (!status) {
    if (pastExpiry) await markExpired(invoice.id);
    return;
  }

  const outcome = paymentOutcome(status);
  if (outcome === "failed") {
    if (pastExpiry || ["expire", "cancel"].includes(status.transaction_status)) await markExpired(invoice.id);
    return;
  }
  if (outcome !== "paid") return;

  if (Math.round(Number(status.gross_amount)) !== invoice.amount) {
    console.error(`billing: nominal tidak cocok untuk ${invoice.id}: midtrans=${status.gross_amount} invoice=${invoice.amount}`);
    return;
  }
  await markPaid(invoice.id);
}
