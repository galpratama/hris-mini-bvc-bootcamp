import Link from "next/link";
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { TEAM_SIZE, pageMetadata } from "@/lib/site";
import { PLANS, TRIAL_DAYS, formatRupiah } from "@/lib/billing";
import dashboardShot from "@/public/landing/dashboard.jpg";
import { BrowserShot, Eyebrow, Faq, Section, SectionTitle } from "@/components/marketing";
import { PLAN_LATER, PlanCard, TRIAL_LINE, TRY_FREE } from "@/components/pricing";
import { HeroMocks } from "@/components/landing/hero-mocks";
import { Bento } from "@/components/landing/bento";
import { ApprovalDemo } from "@/components/landing/approval-demo";
import { LANDING_FAQ } from "@/components/landing/content";
import { JsonLd, faqLd, softwareApplicationLd, webPageLd } from "@/components/json-ld";

export const metadata: Metadata = pageMetadata({
  title: "HRIS Mini · Aplikasi pengajuan cuti karyawan online",
  absoluteTitle: true,
  description:
    `Aplikasi cuti karyawan untuk tim ${TEAM_SIZE} orang: ajukan dari HP, approval atasan satu klik. Mulai ${formatRupiah(PLANS.yearly.pricePerSeatMonth)}/karyawan/bulan, gratis ${TRIAL_DAYS} hari.`,
  path: "/",
});

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

const PAINS = [
  { before: "Pengajuan cuti tercecer di chat", after: "Semua pengajuan masuk ke satu tempat, lengkap dengan status menunggu, disetujui atau ditolak." },
  { before: "Saldo cuti dihitung manual di spreadsheet", after: "Saldo tahunan terpotong otomatis begitu cuti disetujui. Sabtu dan Minggu tidak ikut dihitung." },
  { before: "Surat dokter dikirim lewat foto di grup", after: "Surat dokter diunggah bersama pengajuan, dan hanya bisa dibuka karyawan itu dan atasannya." },
];

const MORE_FEATURES = [
  { title: "4 jenis cuti", text: "Tahunan, sakit, izin tidak dibayar dan melahirkan, masing-masing dengan aturannya sendiri." },
  { title: "Kelola karyawan", text: "Tambah karyawan, atur atasan dan admin, nonaktifkan yang keluar tanpa menghapus riwayat." },
  { title: "Siapa yang cuti bulan ini", text: "Satu kartu di dashboard untuk melihat siapa yang sedang atau akan cuti." },
];

const STEPS = [
  { title: "Daftarkan perusahaan", text: "Isi nama perusahaan, nama, jabatan, email dan password. Kurang dari 2 menit, langsung masuk sebagai admin." },
  { title: "Tambah karyawan & atasan", text: "Buatkan akun untuk tim dan tentukan siapa atasan masing-masing." },
  { title: "Tim mulai mengajukan cuti", text: "Karyawan mengajukan dari HP, atasan menyetujui, saldo langsung diperbarui." },
];

const SECURITY = [
  { title: "Data tiap perusahaan terpisah", text: "Diuji otomatis supaya data satu perusahaan tidak bisa dibuka perusahaan lain." },
  { title: "Password tidak disimpan mentah", text: "Password diacak satu arah (hash) sebelum disimpan, dan percobaan login yang salah dibatasi." },
  { title: "Akses dicek di server", text: "Setiap halaman dan setiap aksi dicek di server, bukan cuma disembunyikan di tampilan." },
  { title: "Database di Asia", text: "Database disimpan di region Tokyo, dekat dengan Indonesia." },
];

export default function LandingPage() {
  return (
    <>
      <JsonLd
        data={[
          webPageLd({ name: "HRIS Mini · Aplikasi pengajuan cuti karyawan online", description: String(metadata.description), path: "/" }),
          softwareApplicationLd(),
          faqLd(LANDING_FAQ),
        ]}
      />

      <section className="hero-glow relative overflow-hidden px-4 pt-32 pb-20 sm:px-6 sm:pt-40">
        <div aria-hidden className="grid-lines pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-4xl text-center">
          <p className="rise" style={d(0)}>
            <Eyebrow>Aplikasi cuti untuk tim {TEAM_SIZE} orang</Eyebrow>
          </p>
          <h1 className="rise-y mt-6 text-[2.6rem] leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl" >
            Cuti karyawan beres dalam <span className="accent">satu klik</span>, bukan sepuluh chat.
          </h1>
          <p className="rise mx-auto mt-6 max-w-2xl text-lg text-pretty text-[#575b69]" style={d(180)}>
            HRIS Mini adalah aplikasi pengajuan cuti karyawan. Karyawan mengajukan dari HP, atasan menyetujui dalam satu klik, saldo terhitung otomatis. Tanpa spreadsheet dan tanpa rekap manual di akhir bulan.
          </p>
          <div className="rise mt-9 flex flex-wrap justify-center gap-3" style={d(260)}>
            <Link href="/daftar" className="btn-primary min-h-12 rounded-full px-7 text-base shadow-[0_12px_30px_-10px_rgba(59,59,227,.7)]">
              {TRY_FREE}
            </Link>
            <Link href="/harga" className="btn-outline min-h-12 rounded-full px-7 text-base">Lihat harga</Link>
          </div>
          <p className="rise mt-4 text-sm text-[#575b69]" style={d(320)}>Tanpa kartu kredit saat masa coba · Bayar pakai QRIS, virtual account, e-wallet atau kartu</p>
        </div>
        <HeroMocks />
      </section>

      <Section className="bg-white">
        <SectionTitle eyebrow="Sebelum & sesudah" title={<>Yang <span className="accent">hilang</span> setelah pakai HRIS Mini</>} center />
        <div className="grid gap-4 md:grid-cols-3">
          {PAINS.map((p, i) => (
            <div key={p.before} data-reveal style={d(i * 120)} className="rounded-3xl border border-line bg-gradient-to-b from-white to-[#faf9ff] p-6">
              <p className="text-muted"><span className="sr-only">Sebelum: </span><span className="strike">{p.before}</span></p>
              <p className="after-line mt-4 flex gap-2.5 font-medium">
                <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-ok-soft text-xs text-ok">✓</span>
                <span><span className="sr-only">Sesudah: </span>{p.after}</span>
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="fitur" className="bg-[#fbfaff]">
        <SectionTitle
          eyebrow="Fitur"
          title={<>Semua yang dibutuhkan untuk urusan <span className="accent">cuti</span></>}
          lead="Fokus ke satu hal dan dikerjakan dengan rapi: pengajuan, approval dan saldo cuti."
          center
        />
        <Bento />
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {MORE_FEATURES.map((f, i) => (
            <div key={f.title} data-reveal style={d(i * 100)} className="rounded-3xl border border-line bg-white p-6">
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section className="relative overflow-hidden bg-white">
        <div aria-hidden className="pointer-events-none absolute -right-40 top-10 size-[28rem] rounded-full bg-pink/25 blur-3xl" />
        <div className="relative grid items-center gap-12 lg:grid-cols-2">
          <div data-reveal>
            <Eyebrow>Untuk atasan</Eyebrow>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
              Atasan cukup buka <span className="accent">satu halaman</span>
            </h2>
            <p className="mt-4 text-lg text-muted">Setiap pengajuan tampil lengkap: alasan, tanggal, lama cuti dan sisa saldo karyawan. Klik setujui, saldo langsung terpotong.</p>
            <ul className="mt-6 grid gap-3">
              {["Setujui dalam satu klik, saldo langsung terpotong", "Tolak dengan alasan yang wajib diisi", "Riwayat keputusan tersimpan rapi"].map((t) => (
                <li key={t} className="flex gap-3">
                  <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary-soft text-xs text-primary">✓</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal style={d(150)} className="mx-auto w-full max-w-md">
            <ApprovalDemo />
          </div>
        </div>
      </Section>

      <Section className="bg-[#fbfaff]">
        <SectionTitle
          eyebrow="Tampilan asli"
          title={<>Begini tampilannya di <span className="accent">dashboard</span></>}
          lead="Saldo cuti, siapa yang cuti bulan ini, dan pengajuan terakhir. Langsung terlihat begitu masuk."
          center
        />
        <div data-reveal className="mx-auto max-w-5xl">
          <BrowserShot src={dashboardShot} alt="Dashboard HRIS Mini: saldo cuti tahunan, siapa yang cuti bulan ini, dan pengajuan terakhir" />
        </div>
      </Section>

      <Section className="bg-white">
        <SectionTitle eyebrow="Cara mulai" title={<>Mulai dalam <span className="accent">3 langkah</span></>} center />
        <div data-reveal className="relative">
        <div aria-hidden className="absolute top-5 right-[16%] left-[16%] hidden h-px bg-line md:block">
          <span className="step-line block h-full bg-gradient-to-r from-primary via-violet to-pink" />
        </div>
        <ol className="relative grid gap-8 md:grid-cols-3 md:gap-6">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative text-center">
              <span className="relative mx-auto grid size-10 place-items-center rounded-full bg-primary font-semibold text-white ring-8 ring-white" aria-hidden>{i + 1}</span>
              <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
        </div>
      </Section>

      <Section className="bg-[#fbfaff]">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div data-reveal>
            <Eyebrow>Keamanan</Eyebrow>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
              Data HR itu <span className="accent">sensitif</span>. Makanya kami jaga ketat.
            </h2>
            <p className="mt-4 text-lg text-muted">Cuti sakit termasuk data kesehatan. Di dashboard, karyawan lain hanya melihat “Cuti”, bukan jenis cutinya.</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {SECURITY.map((s, i) => (
              <li key={s.title} data-reveal style={d(i * 90)} className="lift rounded-3xl border border-line bg-white p-5">
                <span aria-hidden className="grid size-9 place-items-center rounded-xl bg-primary-soft text-primary">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Z" /><path d="m9 12 2 2 4-4" /></svg>
                </span>
                <h3 className="mt-3 font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="harga" className="bg-white">
        <SectionTitle eyebrow="Harga" title={<>Harga <span className="accent">sederhana</span>, sesuai jumlah karyawan</>} lead={TRIAL_LINE} center />
        <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
          <div data-reveal>
            <PlanCard cycle="monthly">
              <Link href="/daftar" className="btn-outline w-full">{TRY_FREE}</Link>
            </PlanCard>
          </div>
          <div data-reveal style={d(120)}>
            <PlanCard cycle="yearly" highlight>
              <Link href="/daftar" className="btn-primary w-full">{TRY_FREE}</Link>
            </PlanCard>
          </div>
        </div>
        <p className="mt-4 text-center text-sm text-[#575b69]">{PLAN_LATER}</p>
        <p className="mt-4 text-center"><Link href="/harga" className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary hover:underline">Hitung biaya untuk timmu <span aria-hidden>→</span></Link></p>
      </Section>

      <Section id="faq" className="bg-[#fbfaff]">
        <SectionTitle eyebrow="FAQ" title={<>Pertanyaan yang sering <span className="accent">muncul</span></>} center />
        <div data-reveal className="mx-auto max-w-3xl">
          <Faq items={LANDING_FAQ} />
        </div>
      </Section>

      <section className="px-4 pb-20 sm:px-6">
        <div data-reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-[#16134a] px-6 py-14 text-center text-white sm:px-12 sm:py-20">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_0%,rgba(123,92,255,.55),transparent_70%),radial-gradient(35%_45%_at_85%_100%,rgba(246,168,216,.35),transparent_70%)]" />
          <div className="relative">
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
              Rapikan cuti timmu <span className="font-serif font-normal italic text-pink">mulai hari ini</span>
            </h2>
            <p className="mt-4 text-white/75">{TRIAL_LINE}</p>
            <Link href="/daftar" className="btn mt-8 min-h-12 rounded-full border-white bg-white px-7 text-base text-[#16134a] hover:bg-primary-soft focus-visible:ring-white focus-visible:ring-offset-[#16134a]">
              {TRY_FREE}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
