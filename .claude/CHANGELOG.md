# Changelog

## 2026-12-15

- Tambah `docs/prd-cuti.md`: PRD modul pengajuan cuti (SQLite + Drizzle untuk pertemuan 1, approval 1 level, 4 jenis cuti, weekend dikecualikan).
- Tambah `docs/prd-cuti-visual.html`: versi visual PRD (diagram status, langkah per role, mockup layar, kalkulator hari, ERD, stack), dipublish sebagai artefak "Alur pengajuan cuti".
- PRD v2: login username + password (scrypt, tabel sessions), database libSQL agar bisa pindah ke Turso, cuti melahirkan dikecualikan dari aturan tahun sama, UI pakai Tailwind tanpa shadcn.
- Scaffold aplikasi: Next.js 16 + Tailwind 4 + Drizzle/libSQL. Login username/password (scrypt, tabel sessions), dashboard, form pengajuan dengan preview hari, riwayat + batal, approval atasan (setujui/tolak dengan alasan), lampiran surat dokter dengan cek akses, seed 8 karyawan. `cacheComponents` dimatikan agar pola baca cookie tetap sederhana. UI mengikuti desain referensi dashboard HR.
- Fix: upload surat dokter > 1 MB bikin "Failed to fetch" (batas body Server Actions default 1 MB). Batas dinaikkan ke 3 MB di `next.config.ts`, dan form menolak file > 2 MB atau bukan JPG/PNG/PDF sebelum dikirim.
- Lampiran surat dokter pindah dari folder `uploads/` ke tabel `attachments` (BLOB) supaya bisa jalan di Vercel tanpa disk permanen. Tabel sudah di-push ke Turso; round-trip 2 MB lolos.
- Audit keamanan OWASP Top 10 (`docs/security-audit-owasp.md`): password demo publik dirotasi di Turso, rate limit login, cek magic bytes lampiran, security headers, sembunyikan jenis cuti orang lain, batas panjang alasan tolak, purge sesi kedaluwarsa, log login gagal.
- Tambah `docs/plan-saas-payment-gateway.md`: riset payment gateway (Mayar, DOKU, Midtrans, Xendit) dan rencana fase SaaS multi-tenant + billing.
- Tambah `docs/prd-multi-tenant.md`: PRD multi-tenant sederhana (company_id di users, login email, daftar perusahaan, admin kelola karyawan, aturan isolasi T1–T10, seed 2 perusahaan, kriteria diterima).
- PRD multi-tenant v2: terapkan hasil review independen (prosedur pindah Turso tanpa push langsung, pengaman seed --force, cek active di getCurrentUser, aktivasi ulang cek atasan, cek admin di page+action, 404 konsisten, test isolasi dengan DB sementara, race email unik, owner_user_id; T5 disederhanakan, T10 digabung ke T7).
- Tambah `docs/prd-multi-tenant-visual.html` (artefak "HRIS Mini jadi SaaS"): sebelum/sesudah, demo isolasi interaktif, mockup /login /daftar /karyawan /tagihan, tampilan HP, siklus status langganan, ERD, fase kerja.
- Implementasi multi-tenant (PRD v2): tabel companies, users.company_id/role/active, login email, /daftar, /karyawan (tambah, edit, reset password, nonaktif/aktif) dengan aturan T1–T9, filter per perusahaan di dashboard & sidebar, kartu ajakan, seed 2 perusahaan + pengaman --force, test isolasi (npm run test:db). Database lokal lama dicadangkan ke local.db.pre-multitenant.bak, dev memakai .env.development.local.
- Landing page (/), /harga (kalkulator), /syarat, /privasi; dashboard pindah ke /dashboard. Billing Midtrans Sandbox: harga Rp12.000/karyawan/bulan (tahunan Rp10.000), min 5, trial 14 hari, status dari tanggal (trial/aktif/menunggak/dibatasi), /tagihan, webhook /api/billing/midtrans (signature + cek ulang status API + nominal + idempoten), kunci tulis saat dibatasi, banner. Docs: docs/billing-midtrans.md.
- Tes end-to-end Midtrans Sandbox lokal (QRIS simulator): bulanan & tahunan lunas, periode mulai dari akhir trial, webhook signature asli 200 / palsu 403, idempoten. Fix: /tagihan memuat ulang setelah sinkronisasi mengubah status, supaya banner tidak basi.
