import type { Metadata } from "next";
import { Blank, LegalPage } from "@/components/legal";
import { JsonLd, breadcrumbLd } from "@/components/json-ld";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  noindex: true,
  title: "Kebijakan privasi",
  description: "Data apa yang diproses HRIS Mini, untuk apa, siapa pihak yang terlibat, dan bagaimana data cuti serta surat dokter karyawan dijaga sesuai UU PDP.",
  path: "/privasi",
});

export default function PrivacyPage() {
  return (
    <LegalPage title="Kebijakan privasi" updated="18 Desember 2026">
      <JsonLd
        data={breadcrumbLd([
          { name: "Beranda", path: "/" },
          { name: "Kebijakan privasi", path: "/privasi" },
        ])}
      />
      <p>
        Kebijakan ini menjelaskan data apa yang diproses HRIS Mini, untuk apa, dan bagaimana kami menjaganya, dengan mengacu pada Undang-Undang
        Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP).
      </p>

      <h2>1. Peran kami</h2>
      <p>
        Untuk data karyawan, perusahaan pelanggan adalah <b>pengendali data</b>, dan <Blank>nama badan usaha</Blank> adalah <b>prosesor data</b> yang
        memproses data atas instruksi pelanggan. Untuk data admin yang mendaftar dan data tagihan, kami adalah pengendali data.
      </p>

      <h2>2. Data yang diproses</h2>
      <ul>
        <li>Data akun: nama, email kerja, jabatan, departemen, atasan, peran dan password (disimpan dalam bentuk hash, tidak bisa dibaca kembali).</li>
        <li>Data cuti: jenis cuti, tanggal, alasan, status dan catatan atasan.</li>
        <li>
          Surat dokter untuk cuti sakit. Ini termasuk <b>data kesehatan</b>, yaitu data pribadi yang bersifat spesifik. Surat hanya bisa dibuka oleh
          karyawan itu dan atasan langsungnya.
        </li>
        <li>Data teknis: alamat IP dan waktu percobaan login, untuk keamanan.</li>
        <li>Data tagihan: nama dan email admin, nominal dan status pembayaran. Data kartu atau rekening diproses langsung oleh Midtrans dan tidak kami simpan.</li>
      </ul>

      <h2>3. Tujuan pemrosesan</h2>
      <ul>
        <li>Menjalankan fitur pengajuan, persetujuan dan saldo cuti.</li>
        <li>Menjaga keamanan akun, termasuk membatasi percobaan login yang salah.</li>
        <li>Memproses tagihan dan pembayaran langganan.</li>
      </ul>
      <p>Kami tidak menjual data dan tidak memakainya untuk iklan.</p>

      <h2>4. Pihak lain yang terlibat</h2>
      <ul>
        <li>Vercel: hosting aplikasi.</li>
        <li>Turso: database. Data disimpan di region Asia Pasifik (Tokyo, Jepang), sehingga terjadi transfer data ke luar negeri sesuai ketentuan UU PDP.</li>
        <li>Midtrans: pemrosesan pembayaran.</li>
      </ul>

      <h2>5. Penyimpanan dan penghapusan</h2>
      <p>
        Data disimpan selama perusahaan masih berlangganan atau masih dalam masa dibatasi. Karyawan yang dinonaktifkan tetap tersimpan supaya riwayat cuti
        utuh. Pelanggan bisa meminta penghapusan seluruh data perusahaannya lewat <Blank>email kontak</Blank>, dan kami memprosesnya paling lama{" "}
        <Blank>jumlah hari</Blank> hari.
      </p>

      <h2>6. Keamanan</h2>
      <ul>
        <li>Koneksi selalu terenkripsi (HTTPS).</li>
        <li>Data setiap perusahaan dipisah dan aksesnya dicek di server.</li>
        <li>Password di-hash dan sesi login bisa dicabut admin kapan saja.</li>
      </ul>

      <h2>7. Hak pemilik data</h2>
      <p>
        Karyawan bisa meminta akses, perbaikan atau penghapusan datanya lewat admin perusahaannya. Kalau tidak tertangani, hubungi kami di{" "}
        <Blank>email kontak</Blank>.
      </p>

      <h2>8. Kontak</h2>
      <p>
        <Blank>nama badan usaha</Blank> · <Blank>alamat</Blank> · <Blank>email kontak</Blank>
      </p>
    </LegalPage>
  );
}
