import Link from "next/link";
import { billingStatus, formatDay, type BillingDates, type BillingState } from "@/lib/billing";

export const STATE_LABEL: Record<BillingState, string> = {
  trial: "Masa coba",
  active: "Aktif",
  past_due: "Menunggak",
  suspended: "Dibatasi",
};

const STATE_STYLE: Record<BillingState, string> = {
  trial: "bg-primary-soft text-primary",
  active: "bg-ok-soft text-ok-ink",
  past_due: "bg-amber-100 text-amber-900",
  suspended: "bg-bad-soft text-bad-ink",
};

export function StateBadge({ state }: { state: BillingState }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATE_STYLE[state]}`}>{STATE_LABEL[state]}</span>;
}

export function BillingBanner({ company, isAdmin }: { company: BillingDates; isAdmin: boolean }) {
  const { state, coveredUntil, graceUntil, daysLeft } = billingStatus(company);
  const cta = isAdmin && (
    <Link href="/tagihan" className="btn-primary shrink-0">
      {state === "trial" ? "Pilih paket" : "Bayar sekarang"}
    </Link>
  );

  let tone = "";
  let text: React.ReactNode = null;
  if (state === "trial" && daysLeft <= 3) {
    tone = "border-primary-line bg-primary-soft";
    text = <><b>Masa coba berakhir {formatDay(coveredUntil)}.</b> Pilih paket supaya tim tetap bisa mengajukan cuti.</>;
  } else if (state === "past_due") {
    tone = "border-amber-300 bg-amber-50 text-amber-950";
    text = <><b>Langganan lewat jatuh tempo.</b> Bayar sebelum {formatDay(graceUntil)} supaya akun tidak dibatasi.</>;
  } else if (state === "suspended") {
    tone = "border-bad bg-bad-soft text-bad-ink";
    text = (
      <>
        <b>Akun dibatasi.</b> Data tetap bisa dilihat, tapi pengajuan cuti, approval dan tambah karyawan dikunci
        {isAdmin ? " sampai tagihan lunas." : ". Hubungi admin perusahaanmu."}
      </>
    );
  }
  if (!text) return null;

  return (
    <div role="status" className={`mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4 ${tone}`}>
      <p className="text-sm">{text}</p>
      {cta}
    </div>
  );
}
