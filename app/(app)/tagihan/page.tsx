import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { countActiveEmployees, getCompanyBilling } from "@/lib/data";
import { listInvoices, syncInvoice } from "@/lib/billing-sync";
import { PLANS, billingStatus, formatDay, formatRupiah, quote, type Cycle } from "@/lib/billing";
import { isMidtransConfigured } from "@/lib/midtrans";
import { Card, PageHeader } from "@/components/ui";
import { PlanCard } from "@/components/pricing";
import { StateBadge } from "@/components/billing-status";
import { PayButton } from "./pay-button";

const INVOICE_STATUS = {
  pending: { label: "Menunggu pembayaran", style: "bg-amber-100 text-amber-900" },
  paid: { label: "Lunas", style: "bg-ok-soft text-ok-ink" },
  expired: { label: "Kedaluwarsa", style: "border border-dashed border-line text-muted" },
} as const;

export default async function BillingPage() {
  const admin = await requireAdmin();
  const configured = isMidtransConfigured();

  if (configured) {
    const pending = (await listInvoices(admin.companyId)).filter((i) => i.status === "pending").slice(0, 5);
    await Promise.allSettled(pending.map(syncInvoice));
    const stillPending = (await listInvoices(admin.companyId)).filter(
      (i) => i.status === "pending" && pending.some((p) => p.id === i.id),
    );
    if (stillPending.length !== pending.length) redirect("/tagihan");
  }

  const [company, invoices, activeEmployees] = await Promise.all([
    getCompanyBilling(admin.companyId),
    listInvoices(admin.companyId),
    countActiveEmployees(admin.companyId),
  ]);
  const status = billingStatus(company);
  const now = new Date().toISOString();

  return (
    <>
      <PageHeader title="Tagihan" subtitle={`Langganan ${admin.companyName}.`} />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Status langganan</h2>
            <StateBadge state={status.state} />
          </div>
          <p className="mt-4 text-sm text-muted">
            {status.state === "trial" && "Masa coba gratis sampai"}
            {status.state === "active" && "Sudah dibayar sampai"}
            {status.state === "past_due" && "Jatuh tempo sejak"}
            {status.state === "suspended" && "Dibatasi sejak"}
          </p>
          <p className="text-2xl font-bold tracking-tight">
            {formatDay(status.state === "suspended" ? status.graceUntil : status.coveredUntil)}
          </p>
          {status.state === "past_due" && (
            <p className="mt-2 text-sm text-amber-900">Akun dibatasi kalau belum dibayar sampai {formatDay(status.graceUntil)}.</p>
          )}
          <dl className="mt-5 grid gap-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-muted">Karyawan aktif</dt><dd className="font-semibold">{activeEmployees}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted">Yang ditagih</dt><dd className="font-semibold">{quote("monthly", activeEmployees).seats} karyawan</dd></div>
          </dl>
          <p className="mt-3 text-xs text-muted">Tagihan dihitung dari karyawan aktif saat tagihan dibuat, minimal 5. Karyawan nonaktif tidak ditagih.</p>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          {(Object.keys(PLANS) as Cycle[]).map((cycle) => {
            const q = quote(cycle, activeEmployees);
            return (
              <PlanCard key={cycle} cycle={cycle} highlight={cycle === "yearly"}>
                <p className="mb-3 text-sm">
                  Total sekarang: <b>{formatRupiah(q.amount)}</b> untuk {q.seats} karyawan × {q.months} bulan.
                </p>
                <PayButton cycle={cycle} label={`Bayar ${PLANS[cycle].label.toLowerCase()}`} disabled={!configured} />
              </PlanCard>
            );
          })}
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-white px-5 py-4 text-sm text-muted">
        {configured ? (
          process.env.MIDTRANS_IS_PRODUCTION === "true" ? (
            "Pembayaran diproses Midtrans: QRIS, transfer virtual account, e-wallet dan kartu."
          ) : (
            <>Mode <b>sandbox Midtrans</b>: pakai data uji dari dokumentasi Midtrans, tidak ada uang sungguhan yang terpotong.</>
          )
        ) : (
          <>Pembayaran belum aktif: isi <code>MIDTRANS_SERVER_KEY</code> di environment variable.</>
        )}
      </div>

      <Card title="Riwayat tagihan" className="mt-4">
        {invoices.length === 0 ? (
          <p className="py-6 text-center text-muted">Belum ada tagihan.</p>
        ) : (
          <ul className="divide-y divide-line">
            {invoices.map((inv) => {
              const s = INVOICE_STATUS[inv.status];
              const canResume = inv.status === "pending" && inv.paymentUrl && inv.expiresAt > now;
              return (
                <li key={inv.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-medium">{PLANS[inv.cycle].label} · {inv.seats} karyawan · {formatRupiah(inv.amount)}</p>
                    <p className="text-sm text-muted">
                      {formatDay(inv.periodStart)} – {formatDay(inv.periodEnd)} · <span className="font-mono text-xs">{inv.id}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${s.style}`}>{s.label}</span>
                    {canResume && <a href={inv.paymentUrl!} className="btn-outline">Lanjutkan bayar</a>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </>
  );
}
