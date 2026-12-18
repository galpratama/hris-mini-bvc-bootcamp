import { BILLING_FAQ } from "@/components/marketing";
import { FEATURES } from "@/components/pricing";
import { GRACE_DAYS, MIN_SEATS, PLANS, TRIAL_DAYS, formatRupiah, quote } from "@/lib/billing";
import { ANNUAL_QUOTA } from "@/lib/leave";
import { SITE_DESCRIPTION, SITE_NAME, TEAM_SIZE, absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

function body() {
  const m = PLANS.monthly.pricePerSeatMonth;
  const y = PLANS.yearly.pricePerSeatMonth;
  const examples = [10, 25, 50]
    .map((n) => {
      const monthly = quote("monthly", n).amount;
      const yearly = quote("yearly", n).amount;
      return `- ${n} karyawan: ${formatRupiah(monthly)}/bulan (bulanan) atau ${formatRupiah(yearly)}/tahun (tahunan, hemat ${formatRupiah(monthly * 12 - yearly)}).`;
    })
    .join("\n");

  return `# ${SITE_NAME}

> ${SITE_NAME} adalah aplikasi web (SaaS) asal Indonesia untuk pengajuan cuti karyawan, approval atasan, dan perhitungan saldo cuti otomatis, untuk perusahaan dengan ${TEAM_SIZE} karyawan. Harga ${formatRupiah(m)} per karyawan per bulan (bulanan) atau ${formatRupiah(y)} per karyawan per bulan (tahunan), minimal ${MIN_SEATS} karyawan, gratis ${TRIAL_DAYS} hari tanpa kartu kredit.

${SITE_DESCRIPTION} Seluruh antarmuka berbahasa Indonesia. Pembayaran dalam Rupiah lewat Midtrans (QRIS, virtual account bank, e-wallet, kartu).

## Untuk siapa

- Perusahaan, startup dan UMKM di Indonesia dengan ${TEAM_SIZE} karyawan.
- Tim HR atau admin yang masih mencatat cuti lewat chat, kertas, atau spreadsheet.
- Atasan yang perlu menyetujui cuti timnya dengan cepat dari HP.

## Fitur

${FEATURES.map((f) => `- ${f}`).join("\n")}
- 4 jenis cuti: tahunan, sakit, izin tidak dibayar, dan melahirkan.
- Saldo cuti tahunan ${ANNUAL_QUOTA} hari per tahun, terpotong otomatis saat cuti disetujui; Sabtu dan Minggu tidak dihitung; saldo tidak bisa minus.
- Pengajuan yang tanggalnya menabrak pengajuan karyawan itu sendiri (menunggu atau disetujui) otomatis ditolak.
- Kartu "siapa cuti bulan ini" di dashboard tanpa membuka jenis cuti (data kesehatan tetap privat).
- Database di region Asia (Tokyo).

## Harga

- Paket bulanan: ${formatRupiah(m)} per karyawan aktif per bulan.
- Paket tahunan: ${formatRupiah(y)} per karyawan aktif per bulan, dibayar di muka ${formatRupiah(y * 12)} per karyawan per tahun.
- Tagihan minimal ${MIN_SEATS} karyawan. Karyawan nonaktif tidak ditagih.
- Masa coba gratis ${TRIAL_DAYS} hari, semua fitur, tanpa kartu kredit. Tidak otomatis berubah menjadi berbayar.
- Tidak diperpanjang otomatis, tanpa kontrak, tanpa biaya pembatalan. Masa tenggang ${GRACE_DAYS} hari setelah periode berakhir.
- Mata uang: Rupiah (IDR). Pembayaran diproses Midtrans.

Contoh biaya:
${examples}

## Pertanyaan umum

${BILLING_FAQ.map((f) => `- ${f.q} ${f.a}`).join("\n")}

## Halaman

- [Beranda](${absoluteUrl("/")}): ringkasan produk, fitur, keamanan data, dan FAQ.
- [Harga](${absoluteUrl("/harga")}): paket bulanan dan tahunan, kalkulator biaya, contoh tagihan.
- [Daftar gratis](${absoluteUrl("/daftar")}): daftarkan perusahaan dan mulai masa coba ${TRIAL_DAYS} hari.

## Optional

- [Syarat & ketentuan](${absoluteUrl("/syarat")}): pembayaran, perpanjangan, pembatalan, pengembalian dana.
- [Kebijakan privasi](${absoluteUrl("/privasi")}): data yang diproses dan pelindungan data sesuai UU PDP.
`;
}

export function GET() {
  return new Response(body(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
