# HRIS Mini

Aplikasi pengajuan cuti karyawan, multi-perusahaan (SaaS), untuk demo bootcamp Belajar Vibe Coding.

- PRD cuti: [docs/prd-cuti.md](docs/prd-cuti.md) · visual: [docs/prd-cuti-visual.html](docs/prd-cuti-visual.html)
- PRD multi-tenant: [docs/prd-multi-tenant.md](docs/prd-multi-tenant.md) · visual: [docs/prd-multi-tenant-visual.html](docs/prd-multi-tenant-visual.html)
- Billing & Midtrans (harga, cara kerja, setup sandbox): [docs/billing-midtrans.md](docs/billing-midtrans.md)
- Riset & rencana payment gateway: [docs/plan-saas-payment-gateway.md](docs/plan-saas-payment-gateway.md)

## Stack

Next.js 16 (App Router) · Tailwind CSS 4 · Drizzle ORM · libSQL (SQLite lokal, bisa pindah ke Turso) · login email + password tanpa layanan pihak ketiga. Satu database untuk semua perusahaan, dipisah lewat `users.company_id`.

## Menjalankan

```bash
npm install
cp .env.example .env
npm run db:setup
npm run dev
```

Isi `SEED_PASSWORD` di `.env` (minimal 12 karakter, jangan pernah di-commit) sebelum `db:setup`. Buka http://localhost:3000. Password semua akun demo adalah nilai `SEED_PASSWORD` itu. Perusahaan baru juga bisa daftar sendiri di `/daftar`.

| Perusahaan | Email | Peran | Atasan |
|------------|-------|-------|--------|
| PT Maju Jaya | `rina@majujaya.test` | Direktur, **admin** (cutinya langsung disetujui) | — |
| | `budi@majujaya.test` | Engineering Manager | rina |
| | `sari@majujaya.test` | Design Lead | rina |
| | `andi@`, `fajar@`, `rizky@majujaya.test` | Staf Engineering | budi |
| | `dewi@`, `maya@majujaya.test` | Staf Design | sari |
| CV Sinar Abadi | `agus@sinarabadi.test` | Pemilik, **admin** | — |
| | `lina@`, `tono@sinarabadi.test` | Staf | agus |

`npm run db:seed` mengembalikan data lokal ke kondisi awal kapan saja. Seed **menolak jalan** ke database selain file lokal (`file:`), kecuali dengan `npm run db:seed -- --force`.

Kalau `.env` mengarah ke Turso tapi kamu ingin development memakai database lokal, buat `.env.development.local` berisi `DATABASE_URL=file:local.db` dan `DATABASE_AUTH_TOKEN=` (kosong). `next dev` akan memakainya. Untuk script, jalankan dengan `DATABASE_URL=file:local.db` di depan perintahnya.

## Script

| Perintah | Fungsi |
|----------|--------|
| `npm run dev` | Server development |
| `npm run db:push` | Sinkronkan skema `db/schema.ts` ke database |
| `npm run db:seed` | Hapus semua data lalu isi ulang data demo |
| `npm test` | Unit test aturan hitung hari & validasi cuti |
| `npm run test:db` | Test isolasi data antar-perusahaan & pelunasan tagihan (database sementara) |
| `npm run lint` | ESLint |

## Struktur

```
app/
  (marketing)/      halaman publik: landing (/), harga, syarat, privasi
  (app)/            halaman setelah login: dashboard, cuti, cuti/baru, approval, karyawan & tagihan (admin)
  api/billing/midtrans/  webhook notifikasi pembayaran Midtrans
  login/            halaman login (email)
  daftar/           daftar perusahaan baru + admin pertama
  lampiran/[id]/    buka surat dokter dari tabel attachments (hanya pemilik & atasannya)
  actions.ts        server actions: login, daftar, logout, ajukan, batalkan, approve/tolak
  employee-actions.ts  server actions admin: simpan karyawan, reset password, aktif/nonaktif
  billing-actions.ts   server action admin: buat tagihan & arahkan ke Midtrans Snap
components/         komponen UI
db/                 skema Drizzle, koneksi, seed
lib/
  leave.ts          aturan cuti (hitung hari, validasi) — dipakai server & form
  auth.ts           sesi login (tabel sessions + cookie httpOnly)
  data.ts           query database (yang membaca banyak user wajib difilter company_id)
  email.ts          normalisasi & validasi email
  billing.ts        harga, trial, status langganan (dihitung dari tanggal)
  midtrans.ts       Snap, API status, verifikasi signature webhook
  billing-sync.ts   sinkronisasi & pelunasan tagihan (idempoten)
```

## Pindah ke Turso

Isi `.env`:

```
DATABASE_URL=libsql://<nama-db>.turso.io
DATABASE_AUTH_TOKEN=<token>
```

Untuk database Turso yang masih kosong, jalankan `npm run db:push` lalu `npm run db:seed -- --force`. Kode lain tidak perlu diubah. **Jangan** jalankan `db:push` atau seed ke database Turso yang sudah berisi data pelanggan; lihat §11 di PRD multi-tenant.

File surat dokter (maks 2 MB) disimpan di tabel `attachments` di database yang sama, jadi aplikasi bisa jalan di hosting tanpa disk permanen seperti Vercel.

## Pembayaran (Midtrans)

Isi `MIDTRANS_SERVER_KEY` (sandbox: `SB-Mid-server-…`), `MIDTRANS_IS_PRODUCTION=false` dan `APP_URL` di `.env` dan di Vercel. Atur Notification URL di dashboard Midtrans ke `https://<domain>/api/billing/midtrans`. Langkah lengkap dan cara uji sandbox ada di [docs/billing-midtrans.md](docs/billing-midtrans.md). Tanpa key, aplikasi tetap jalan, dan tombol bayar di `/tagihan` dinonaktifkan.
