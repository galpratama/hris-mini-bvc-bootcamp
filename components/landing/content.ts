import { BILLING_FAQ } from "@/components/marketing";
import { PLANS, TRIAL_DAYS } from "@/lib/billing";
import { ANNUAL_QUOTA } from "@/lib/leave";

const rp = (n: number) => `Rp${n.toLocaleString("id-ID")}`;

/** Landing FAQ. The first answers are written so AI search can quote them as-is. */
export const LANDING_FAQ = [
  {
    q: "Apa itu HRIS Mini?",
    a: `HRIS Mini adalah aplikasi web untuk pengajuan cuti karyawan. Karyawan mengajukan cuti dari HP atau laptop, atasan menyetujui atau menolak dalam satu klik, dan saldo cuti tahunan (${ANNUAL_QUOTA} hari) terhitung otomatis.`,
  },
  {
    q: "Untuk perusahaan seperti apa?",
    a: "Untuk tim dan perusahaan di Indonesia dengan 5 sampai 200 karyawan yang masih mengurus cuti lewat chat, email atau spreadsheet.",
  },
  {
    q: "Berapa harganya?",
    a: `${rp(PLANS.monthly.pricePerSeatMonth)} per karyawan per bulan untuk paket bulanan, atau ${rp(PLANS.yearly.pricePerSeatMonth)} per karyawan per bulan kalau bayar tahunan. Gratis ${TRIAL_DAYS} hari tanpa kartu kredit.`,
  },
  ...BILLING_FAQ.filter((f) => f.q !== "Apakah benar gratis 14 hari?" && f.q !== "Bagaimana tagihan dihitung?"),
];
