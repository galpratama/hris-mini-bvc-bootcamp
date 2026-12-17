# HRIS Mini

Aplikasi pengajuan cuti karyawan untuk demo bootcamp Belajar Vibe Coding.

- PRD: [docs/prd-cuti.md](docs/prd-cuti.md)
- PRD visual: [docs/prd-cuti-visual.html](docs/prd-cuti-visual.html)

## Stack

Next.js 16 (App Router) · Tailwind CSS 4 · Drizzle ORM · libSQL (SQLite lokal, bisa pindah ke Turso) · login username + password tanpa layanan pihak ketiga.

## Menjalankan

```bash
npm install
cp .env.example .env
npm run db:setup
npm run dev
```

Isi `SEED_PASSWORD` di `.env` (minimal 12 karakter, jangan pernah di-commit) sebelum `db:setup`. Buka http://localhost:3000. Password semua akun demo adalah nilai `SEED_PASSWORD` itu.

| Username | Peran | Atasan |
|----------|-------|--------|
| `rina` | Direktur (cutinya langsung disetujui) | — |
| `budi` | Engineering Manager | rina |
| `sari` | Design Lead | rina |
| `andi`, `fajar`, `rizky` | Staf Engineering | budi |
| `dewi`, `maya` | Staf Design | sari |

`npm run db:seed` mengembalikan data ke kondisi awal kapan saja.

## Script

| Perintah | Fungsi |
|----------|--------|
| `npm run dev` | Server development |
| `npm run db:push` | Sinkronkan skema `db/schema.ts` ke database |
| `npm run db:seed` | Hapus semua data lalu isi ulang data demo |
| `npm test` | Unit test aturan hitung hari & validasi cuti |
| `npm run lint` | ESLint |

## Struktur

```
app/
  (app)/            halaman setelah login: dashboard, cuti, cuti/baru, approval
  login/            halaman login
  lampiran/[id]/    buka surat dokter dari tabel attachments (hanya pemilik & atasannya)
  actions.ts        server actions: login, logout, ajukan, batalkan, approve/tolak
components/         komponen UI
db/                 skema Drizzle, koneksi, seed
lib/
  leave.ts          aturan cuti (hitung hari, validasi) — dipakai server & form
  auth.ts           sesi login (tabel sessions + cookie httpOnly)
  data.ts           query database
```

## Pindah ke Turso

Isi `.env`:

```
DATABASE_URL=libsql://<nama-db>.turso.io
DATABASE_AUTH_TOKEN=<token>
```

Lalu jalankan `npm run db:setup`. Kode lain tidak perlu diubah.

File surat dokter (maks 2 MB) disimpan di tabel `attachments` di database yang sama, jadi aplikasi bisa jalan di hosting tanpa disk permanen seperti Vercel.
