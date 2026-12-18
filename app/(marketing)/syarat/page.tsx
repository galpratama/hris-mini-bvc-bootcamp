import Link from "next/link";
import type { Metadata } from "next";
import { Blank, LegalPage } from "@/components/legal";
import { GRACE_DAYS, MIN_SEATS, PLANS, TRIAL_DAYS, formatRupiah } from "@/lib/billing";
import { JsonLd, breadcrumbLd } from "@/components/json-ld";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  noindex: true,
  title: "Syarat & ketentuan",
  description: `Syarat penggunaan HRIS Mini: masa coba ${TRIAL_DAYS} hari, harga per karyawan, pembayaran lewat Midtrans, masa tenggang ${GRACE_DAYS} hari, pembatalan dan pengembalian dana.`,
  path: "/syarat",
});

export default function TermsPage() {
  return (
    <LegalPage title="Syarat & ketentuan" updated="18 Desember 2026">
      <JsonLd
        data={breadcrumbLd([
          { name: "Beranda", path: "/" },
          { name: "Syarat & ketentuan", path: "/syarat" },
        ])}
      />
      <p>
        Syarat ini mengatur penggunaan layanan HRIS Mini yang dikelola oleh <Blank>nama badan usaha</Blank> (“kami”). Dengan mendaftarkan
        perusahaan, kamu (“pelanggan”) menyetujui syarat ini atas nama perusahaanmu.
      </p>

      <h2>1. Layanan</h2>
      <p>HRIS Mini adalah aplikasi web untuk pengajuan, persetujuan dan pencatatan cuti karyawan. Layanan diberikan apa adanya sesuai fitur yang tersedia saat itu.</p>

      <h2>2. Akun dan admin</h2>
      <ul>
        <li>Orang yang mendaftarkan perusahaan menjadi admin pertama dan bertanggung jawab atas akun-akun yang dibuat di perusahaannya.</li>
        <li>Admin wajib memakai email yang benar-benar dimiliki karyawan, dan menjaga password tetap rahasia.</li>
        <li>Setiap perusahaan wajib punya minimal satu admin aktif.</li>
      </ul>

      <h2>3. Masa coba</h2>
      <p>Setiap perusahaan baru mendapat masa coba gratis {TRIAL_DAYS} hari dengan semua fitur, tanpa kartu kredit. Masa coba tidak otomatis berubah menjadi langganan berbayar.</p>

      <h2>4. Harga dan pembayaran</h2>
      <ul>
        <li>
          Harga: {formatRupiah(PLANS.monthly.pricePerSeatMonth)} per karyawan aktif per bulan untuk paket bulanan, atau {formatRupiah(PLANS.yearly.pricePerSeatMonth)} per karyawan
          aktif per bulan untuk paket tahunan yang dibayar di muka. Tagihan minimal {MIN_SEATS} karyawan.
        </li>
        <li>Jumlah karyawan dihitung saat tagihan dibuat. Karyawan yang ditambahkan di tengah periode baru ditagih di periode berikutnya.</li>
        <li>Pembayaran diproses oleh PT Midtrans melalui QRIS, virtual account, e-wallet atau kartu. Kami tidak menyimpan data kartu atau rekeningmu.</li>
        <li>Harga dalam Rupiah. Ketentuan pajak mengikuti status <Blank>status pajak badan usaha</Blank>.</li>
      </ul>

      <h2>5. Perpanjangan dan keterlambatan</h2>
      <ul>
        <li>Langganan tidak diperpanjang otomatis. Admin membayar tagihan berikutnya dari menu Tagihan.</li>
        <li>Setelah masa langganan atau masa coba berakhir, ada masa tenggang {GRACE_DAYS} hari dan layanan tetap bisa dipakai penuh.</li>
        <li>Setelah masa tenggang, akun dibatasi: data tetap bisa dilihat, tapi pengajuan cuti, approval dan penambahan karyawan dikunci sampai tagihan dibayar.</li>
      </ul>

      <h2>6. Pembatalan dan pengembalian dana</h2>
      <ul>
        <li>Kamu bisa berhenti kapan saja dengan tidak membayar periode berikutnya. Tidak ada biaya pembatalan.</li>
        <li>Pembayaran untuk periode yang sudah berjalan tidak dikembalikan, kecuali terjadi pembayaran ganda atau kesalahan tagihan dari pihak kami.</li>
        <li>Permintaan pengembalian dana dikirim ke <Blank>email kontak</Blank> paling lambat 14 hari setelah pembayaran, dan diproses paling lama 14 hari kerja.</li>
      </ul>

      <h2>7. Data pelanggan</h2>
      <p>
        Data karyawan dan cuti adalah milik perusahaan pelanggan. Kami memprosesnya hanya untuk menjalankan layanan, sesuai <Link href="/privasi" className="text-primary hover:underline">kebijakan privasi</Link>.
        Pelanggan bisa meminta salinan atau penghapusan data perusahaannya lewat <Blank>email kontak</Blank>.
      </p>

      <h2>8. Penggunaan yang dilarang</h2>
      <ul>
        <li>Mencoba mengakses data perusahaan lain atau menguji celah keamanan tanpa izin tertulis.</li>
        <li>Mendaftarkan email milik orang lain tanpa persetujuannya.</li>
        <li>Memakai layanan untuk tujuan yang melanggar hukum Indonesia.</li>
      </ul>

      <h2>9. Batasan tanggung jawab</h2>
      <p>Kami berusaha menjaga layanan tetap tersedia dan aman, tapi tidak menjamin layanan bebas gangguan. Tanggung jawab kami paling besar sebesar biaya langganan yang dibayar pelanggan dalam 3 bulan terakhir.</p>

      <h2>10. Perubahan syarat</h2>
      <p>Perubahan syarat atau harga diumumkan paling lambat 30 hari sebelum berlaku, dan tidak mengubah periode yang sudah dibayar.</p>

      <h2>11. Hukum yang berlaku</h2>
      <p>Syarat ini tunduk pada hukum Republik Indonesia.</p>

      <h2>12. Kontak</h2>
      <p>
        <Blank>nama badan usaha</Blank> · <Blank>alamat</Blank> · <Blank>email kontak</Blank> · <Blank>nomor telepon/WhatsApp</Blank>
      </p>
    </LegalPage>
  );
}
