import Link from "next/link";
import type { Metadata } from "next";
import { BILLING_FAQ, Faq, Section, SectionTitle } from "@/components/marketing";
import { PLAN_LATER, PlanCard, TRIAL_LINE, TRY_FREE } from "@/components/pricing";
import { MIN_SEATS, PLANS, TRIAL_DAYS, formatRupiah, quote } from "@/lib/billing";
import { pageMetadata } from "@/lib/site";
import { JsonLd, breadcrumbLd, productLd } from "@/components/json-ld";
import { PriceCalculator } from "./calculator";

export const metadata: Metadata = pageMetadata({
  title: "Harga aplikasi cuti karyawan",
  description: `${formatRupiah(PLANS.monthly.pricePerSeatMonth)} per karyawan per bulan, atau ${formatRupiah(PLANS.yearly.pricePerSeatMonth)} kalau bayar tahunan. Minimal ${MIN_SEATS} karyawan, gratis ${TRIAL_DAYS} hari tanpa kartu kredit.`,
  path: "/harga",
});

const EXAMPLES = [10, 25, 50, 100];

export default function PricingPage() {
  return (
    <>
      <JsonLd
        data={[
          productLd(),
          breadcrumbLd([
            { name: "Beranda", path: "/" },
            { name: "Harga", path: "/harga" },
          ]),
        ]}
      />
      <Section className="hero-glow pt-32! sm:pt-40!">
        <div className="max-w-2xl">
          <h1 className="text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">Bayar sesuai jumlah <span className="accent">karyawan aktif</span></h1>
          <p className="mt-4 text-lg text-[#575b69]">Satu paket berisi semua fitur. Pilih bulanan atau tahunan. {TRIAL_LINE}</p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <PlanCard cycle="monthly" as="h2">
            <Link href="/daftar" className="btn-outline w-full">{TRY_FREE}</Link>
          </PlanCard>
          <PlanCard cycle="yearly" highlight as="h2">
            <Link href="/daftar" className="btn-primary w-full">{TRY_FREE}</Link>
          </PlanCard>
        </div>
        <p className="mt-4 text-center text-sm text-[#575b69]">{PLAN_LATER}</p>
      </Section>

      <Section className="bg-white">
        <SectionTitle title="Hitung biaya untuk timmu" />
        <PriceCalculator />

        <div tabIndex={0} role="region" aria-label="Contoh harga per jumlah karyawan" className="mt-10 overflow-x-auto rounded-2xl border border-line outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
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
