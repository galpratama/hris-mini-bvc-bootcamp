import { BILLING_FAQ } from "@/components/marketing";
import { MIN_SEATS, PLANS, TRIAL_DAYS, formatRupiah as rp } from "@/lib/billing";
import { ANNUAL_QUOTA } from "@/lib/leave";
import { TEAM_SIZE } from "@/lib/site";

const COVERED_ABOVE = new Set(["trial", "billing"]);

export const LANDING_FAQ = [
  {
    q: "Apa itu HRIS Mini?",
    a: `HRIS Mini adalah aplikasi web untuk pengajuan cuti karyawan. Karyawan mengajukan cuti dari HP atau laptop, atasan menyetujui atau menolak dalam satu klik, dan saldo cuti tahunan (${ANNUAL_QUOTA} hari) terhitung otomatis.`,
  },
  {
    q: "Untuk perusahaan seperti apa?",
    a: `Untuk tim dan perusahaan di Indonesia dengan ${TEAM_SIZE} karyawan yang masih mengurus cuti lewat chat, email atau spreadsheet.`,
  },
  {
    q: "Berapa harganya?",
    a: `${rp(PLANS.monthly.pricePerSeatMonth)} per karyawan per bulan untuk paket bulanan, atau ${rp(PLANS.yearly.pricePerSeatMonth)} per karyawan per bulan kalau bayar tahunan, minimal ${MIN_SEATS} karyawan. Gratis ${TRIAL_DAYS} hari tanpa kartu kredit.`,
  },
  ...BILLING_FAQ.filter((f) => !COVERED_ABOVE.has(f.id)),
];
