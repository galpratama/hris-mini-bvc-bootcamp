import Link from "next/link";
import type { Metadata } from "next";
import dashboardShot from "@/public/landing/dashboard.jpg";
import approvalShot from "@/public/landing/approval.jpg";
import { BILLING_FAQ, BrowserShot, Faq, Section, SectionTitle } from "@/components/marketing";
import { PlanCard, TRIAL_LINE } from "@/components/pricing";

export const metadata: Metadata = {
  title: "HRIS Mini · Aplikasi pengajuan cuti karyawan",
  description: "Karyawan mengajukan cuti dari HP, atasan menyetujui dalam satu klik, saldo cuti terhitung otomatis. Gratis 14 hari.",
};

const PAINS = [
  { before: "Pengajuan cuti tercecer di chat", after: "Semua pengajuan masuk ke satu tempat, lengkap dengan status menunggu, disetujui atau ditolak." },
  { before: "Saldo cuti dihitung manual di spreadsheet", after: "Saldo tahunan terpotong otomatis begitu cuti disetujui. Sabtu dan Minggu tidak ikut dihitung." },
  { before: "Surat dokter dikirim lewat foto di grup", after: "Surat dokter diunggah bersama pengajuan, dan hanya bisa dibuka karyawan itu dan atasannya." },
];

const FEATURES = [
  { title: "4 jenis cuti", text: "Tahunan, sakit, izin tidak dibayar dan melahirkan, masing-masing dengan aturannya sendiri." },
  { title: "Approval satu klik", text: "Atasan melihat semua pengajuan timnya, lalu menyetujui atau menolak dengan alasan." },
  { title: "Saldo otomatis", text: "12 hari per tahun, dicek saat mengajukan dan dicek ulang saat disetujui. Tidak bisa minus." },
  { title: "Anti bentrok", text: "Pengajuan yang tanggalnya bertabrakan dengan cuti lain otomatis ditolak." },
  { title: "Kelola karyawan", text: "Admin menambah karyawan, mengatur atasan dan admin lain, serta menonaktifkan yang keluar tanpa menghapus riwayatnya." },
  { title: "Siapa cuti bulan ini", text: "Satu kartu di dashboard untuk melihat siapa yang sedang atau akan cuti, tanpa membuka data sensitif." },
];

const STEPS = [
  { title: "Daftarkan perusahaan", text: "Isi nama perusahaan, nama dan email. Kurang dari 2 menit, langsung masuk sebagai admin." },
  { title: "Tambah karyawan & atasan", text: "Buatkan akun untuk tim dan tentukan siapa atasan masing-masing." },
  { title: "Tim mulai mengajukan cuti", text: "Karyawan mengajukan dari HP, atasan menyetujui, saldo langsung terupdate." },
];

const SECURITY = [
  "Data setiap perusahaan dipisah dan diuji otomatis supaya tidak bisa dibuka perusahaan lain.",
  "Password disimpan dalam bentuk hash, dan percobaan login yang salah dibatasi.",
  "Akses dicek di server untuk setiap halaman dan setiap aksi, bukan cuma di tampilan.",
  "Server dan database berada di region Asia (Tokyo) supaya aplikasi tetap cepat dari Indonesia.",
];

export default function LandingPage() {
  return (
    <>
      <section className="overflow-hidden bg-gradient-to-b from-primary-soft/70 to-white px-4 pt-14 pb-16 sm:px-6 sm:pt-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div>
            <span className="inline-flex rounded-full border border-primary-line bg-white px-3 py-1 text-sm font-medium text-primary">
              Untuk tim 5–200 orang
            </span>
            <h1 className="mt-5 text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl">
              Cuti karyawan beres dalam satu klik, bukan sepuluh chat.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              Karyawan mengajukan cuti dari HP, atasan langsung menyetujui, saldo terhitung sendiri. Tanpa spreadsheet dan tanpa rekap manual di akhir bulan.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/daftar" className="btn-primary min-h-12 px-6 text-base">Coba gratis 14 hari</Link>
              <Link href="/harga" className="btn-outline min-h-12 px-6 text-base">Lihat harga</Link>
            </div>
            <p className="mt-4 text-sm text-muted">Tanpa kartu kredit · Bayar pakai QRIS, transfer VA atau e-wallet</p>
          </div>
          <BrowserShot src={dashboardShot} alt="Dashboard HRIS Mini: saldo cuti tahunan, siapa yang cuti bulan ini, dan pengajuan terakhir" priority />
        </div>
      </section>

      <Section className="bg-white">
        <SectionTitle title="Yang hilang setelah pakai HRIS Mini" />
        <div className="grid gap-4 md:grid-cols-3">
          {PAINS.map((p) => (
            <div key={p.before} className="rounded-2xl border border-line p-6">
              <p className="text-muted line-through decoration-bad/60">{p.before}</p>
              <p className="mt-3 font-medium">{p.after}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="fitur" className="bg-page">
        <SectionTitle title="Semua yang dibutuhkan untuk urusan cuti" lead="Fokus ke satu hal dan dikerjakan dengan rapi: pengajuan, approval dan saldo cuti." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border border-line bg-white p-6">
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section className="bg-white">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <BrowserShot src={approvalShot} alt="Halaman approval: kartu pengajuan cuti dengan tombol setujui dan tolak" />
          <div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Atasan cukup buka satu halaman</h2>
            <p className="mt-3 text-lg text-muted">Setiap pengajuan tampil lengkap: alasan, tanggal, lama cuti dan sisa saldo karyawan.</p>
            <ul className="mt-6 grid gap-3">
              {["Setujui dalam satu klik, saldo langsung terpotong", "Tolak dengan alasan yang wajib diisi", "Riwayat keputusan tersimpan rapi"].map((t) => (
                <li key={t} className="flex gap-3"><span aria-hidden className="font-bold text-ok">✓</span>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section className="bg-page">
        <SectionTitle title="Mulai dalam 3 langkah" />
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-line bg-white p-6">
              <span className="grid size-9 place-items-center rounded-full bg-primary font-semibold text-white">{i + 1}</span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section className="bg-white">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Data HR itu sensitif. Kami memperlakukannya begitu.</h2>
            <p className="mt-3 text-lg text-muted">Cuti sakit termasuk data kesehatan. Di dashboard, karyawan lain hanya melihat “Cuti”, bukan jenis cutinya.</p>
          </div>
          <ul className="grid gap-3">
            {SECURITY.map((t) => (
              <li key={t} className="rounded-2xl border border-line p-4">{t}</li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="harga" className="bg-page">
        <SectionTitle title="Harga sederhana, sesuai jumlah karyawan" lead={TRIAL_LINE} />
        <div className="grid gap-6 md:grid-cols-2">
          <PlanCard cycle="monthly">
            <Link href="/daftar" className="btn-outline w-full">Coba gratis 14 hari</Link>
          </PlanCard>
          <PlanCard cycle="yearly" highlight>
            <Link href="/daftar" className="btn-primary w-full">Coba gratis 14 hari</Link>
          </PlanCard>
        </div>
        <p className="mt-6 text-center"><Link href="/harga" className="font-semibold text-primary hover:underline">Hitung biaya untuk timmu →</Link></p>
      </Section>

      <Section id="faq" className="bg-white">
        <SectionTitle title="Pertanyaan yang sering muncul" />
        <Faq items={BILLING_FAQ} />
      </Section>

      <section className="bg-primary px-4 py-16 text-white sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Rapikan cuti timmu mulai hari ini</h2>
            <p className="mt-2 text-white/80">{TRIAL_LINE}</p>
          </div>
          <Link href="/daftar" className="btn min-h-12 border-white bg-white px-6 text-base text-primary hover:bg-primary-soft">Daftarkan perusahaan</Link>
        </div>
      </section>
    </>
  );
}
