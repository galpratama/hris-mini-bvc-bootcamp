import Link from "next/link";
import type { Metadata } from "next";
import { BILLING_FAQ, Faq, Section, SectionTitle } from "@/components/marketing";
import { PlanCard, TRIAL_LINE } from "@/components/pricing";
import { formatRupiah, quote } from "@/lib/billing";
import { PriceCalculator } from "./calculator";

export const metadata: Metadata = {
  title: "Harga · HRIS Mini",
  description: "Rp12.000 per karyawan per bulan, atau Rp10.000 kalau bayar tahunan. Gratis 14 hari, tanpa kartu kredit.",
};

const EXAMPLES = [10, 25, 50, 100];

export default function PricingPage() {
  return (
    <>
      <Section className="bg-gradient-to-b from-primary-soft/70 to-white">
        <div className="max-w-2xl">
          <h1 className="text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl">Bayar sesuai jumlah karyawan aktif</h1>
          <p className="mt-4 text-lg text-muted">Satu paket berisi semua fitur. Pilih bulanan atau tahunan. {TRIAL_LINE}</p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <PlanCard cycle="monthly">
            <Link href="/daftar" className="btn-outline w-full">Coba gratis 14 hari</Link>
          </PlanCard>
          <PlanCard cycle="yearly" highlight>
            <Link href="/daftar" className="btn-primary w-full">Coba gratis 14 hari</Link>
          </PlanCard>
        </div>
      </Section>

      <Section className="bg-white">
        <SectionTitle title="Hitung biaya untuk timmu" />
        <PriceCalculator />

        <div className="mt-10 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[480px] text-left">
            <thead className="bg-page text-sm text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Jumlah karyawan</th>
                <th className="px-5 py-3 font-medium">Bulanan</th>
                <th className="px-5 py-3 font-medium">Tahunan</th>
                <th className="px-5 py-3 font-medium">Hemat per tahun</th>
              </tr>
            </thead>
            <tbody>
              {EXAMPLES.map((n) => {
                const m = quote("monthly", n).amount;
                const y = quote("yearly", n).amount;
                return (
                  <tr key={n} className="border-t border-line">
                    <td className="px-5 py-3 font-semibold">{n} orang</td>
                    <td className="px-5 py-3">{formatRupiah(m)}/bulan</td>
                    <td className="px-5 py-3">{formatRupiah(y)}/tahun</td>
                    <td className="px-5 py-3 font-medium text-ok">{formatRupiah(m * 12 - y)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>

      <Section className="bg-page">
        <SectionTitle title="Pertanyaan soal tagihan" />
        <Faq items={BILLING_FAQ} />
        <p className="mt-6 text-sm text-muted">
          Harga dalam Rupiah. Detail pembayaran, perpanjangan dan pembatalan ada di <Link href="/syarat" className="text-primary hover:underline">syarat & ketentuan</Link>.
        </p>
      </Section>
    </>
  );
}
