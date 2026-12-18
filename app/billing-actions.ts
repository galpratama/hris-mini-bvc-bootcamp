"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, desc, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { billingInvoices } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { countActiveEmployees } from "@/lib/data";
import { INVOICE_EXPIRY_HOURS, PLANS, addDays, isCycle, nextPeriod, quote } from "@/lib/billing";
import { createSnapTransaction, isMidtransConfigured } from "@/lib/midtrans";
import type { FormState } from "@/app/actions";

async function appUrl() {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}

export async function startPayment(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const cycle = formData.get("cycle");
  if (!isCycle(cycle)) return { error: "Paket tidak dikenal." };
  if (!isMidtransConfigured()) return { error: "Pembayaran belum aktif: MIDTRANS_SERVER_KEY belum diisi." };

  const { seats, pricePerSeat, amount } = quote(cycle, await countActiveEmployees(admin.companyId));
  const now = new Date();

  const [open] = await db
    .select()
    .from(billingInvoices)
    .where(
      and(
        eq(billingInvoices.companyId, admin.companyId),
        eq(billingInvoices.status, "pending"),
        eq(billingInvoices.cycle, cycle),
        eq(billingInvoices.amount, amount),
        gt(billingInvoices.expiresAt, addDays(now, 1 / 24).toISOString()),
      ),
    )
    .orderBy(desc(billingInvoices.createdAt))
    .limit(1);
  if (open?.paymentUrl) redirect(open.paymentUrl);

  const period = nextPeriod(admin.company, cycle, now);
  const orderId = `HRIS-${admin.companyId}-${now.getTime()}`;
  await db.insert(billingInvoices).values({
    id: orderId,
    companyId: admin.companyId,
    cycle,
    seats,
    amount,
    periodStart: period.start.toISOString(),
    periodEnd: period.end.toISOString(),
    createdAt: now.toISOString(),
    expiresAt: addDays(now, INVOICE_EXPIRY_HOURS / 24).toISOString(),
  });

  let redirectUrl: string;
  try {
    ({ redirectUrl } = await createSnapTransaction({
      orderId,
      amount,
      item: { id: cycle, name: `HRIS Mini ${PLANS[cycle].label} per karyawan`, price: pricePerSeat, quantity: seats },
      customer: { name: admin.name, email: admin.email },
      finishUrl: `${await appUrl()}/tagihan`,
      expiryHours: INVOICE_EXPIRY_HOURS,
    }));
  } catch (error) {
    await db.delete(billingInvoices).where(eq(billingInvoices.id, orderId));
    console.error("billing: gagal membuat transaksi Midtrans", error);
    return { error: "Gagal menghubungi Midtrans. Coba lagi sebentar." };
  }

  await db.update(billingInvoices).set({ paymentUrl: redirectUrl }).where(eq(billingInvoices.id, orderId));
  redirect(redirectUrl);
}
