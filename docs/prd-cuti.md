# PRD: HRIS Mini, Modul Pengajuan Cuti

Status: Draft v2 · 2026-12-15
Konteks: aplikasi demo bootcamp Belajar Vibe Coding. Pertemuan 1 pakai SQLite lokal (libSQL), nanti bisa dipindah ke Turso tanpa ganti kode. Prinsip: sesedikit mungkin vendor/layanan pihak ketiga, hindari vendor lock-in.

## 1. Latar Belakang

Perusahaan kecil (10–30 karyawan) biasanya mengurus cuti lewat chat atau spreadsheet. Akibatnya:

- Karyawan nggak tahu sisa cutinya.
- Atasan kehilangan jejak pengajuan yang belum di-approve.
- Nggak ada riwayat yang rapi untuk HR.

## 2. Tujuan

1. Karyawan bisa mengajukan cuti dan melihat sisa saldo dalam < 1 menit.
2. Atasan bisa melihat dan memproses semua pengajuan timnya di satu halaman.
3. Saldo cuti tahunan terhitung otomatis dan selalu akurat.
4. Untuk bootcamp: peserta paham konsep tabel, relasi, role dan alur status, yang nanti dipakai lagi di Supabase.

## 3. Pengguna & Role

| Role | Bisa apa |
|------|----------|
| Karyawan | Ajukan cuti, lihat saldo, lihat riwayat sendiri, batalkan pengajuan yang masih `pending` |
| Atasan | Semua hak karyawan + approve/tolak pengajuan bawahan langsung |

- Atasan juga karyawan, dan cutinya di-approve oleh atasannya sendiri.
- Karyawan tanpa atasan (misal Direktur): pengajuannya langsung `approved` otomatis.
- Nggak ada role HR/Admin di v1. Data karyawan dan akun awal (username + password) diisi lewat seed.
- Login pakai username + password. Password disimpan sebagai hash (scrypt bawaan Node.js), sesi disimpan di tabel `sessions` + cookie httpOnly. Tanpa layanan auth pihak ketiga.

## 4. Jenis Cuti & Aturan

| Jenis | Potong saldo | Lampiran | Durasi |
|-------|--------------|----------|--------|
| Cuti tahunan | Ya | Tidak | Bebas, maks sisa saldo |
| Cuti sakit | Tidak | **Wajib** (surat dokter: JPG/PNG/PDF, maks 2 MB) | Bebas |
| Izin (tidak dibayar) | Tidak | Tidak | Bebas |
| Cuti melahirkan | Tidak | Tidak | Tetap 3 bulan, tanggal selesai dihitung otomatis dari tanggal mulai |

### Aturan bisnis

- **R1 Hitung hari**: jumlah hari = hari kerja (Senin–Jumat) antara tanggal mulai s/d selesai, inklusif. Sabtu & Minggu tidak dihitung. Pengecualian: cuti melahirkan pakai hari kalender.
- **R2 Saldo**: 12 hari per tahun kalender, reset tiap 1 Januari, sisa tidak dibawa ke tahun berikutnya.
- **R3 Sisa saldo** = 12 − (hari cuti tahunan `approved` tahun ini).
- **R4 Validasi saat submit** (cuti tahunan): jumlah hari ≤ sisa saldo − hari cuti tahunan yang masih `pending`.
- **R5 Validasi ulang saat approve**: kalau saldo sudah nggak cukup, approve ditolak dengan pesan error.
- **R6 Tanggal**: tanggal selesai ≥ tanggal mulai. Mulai dan selesai harus di tahun yang sama, kecuali cuti melahirkan (boleh melewati tahun). Jumlah hari minimal 1 (mengajukan cuti yang isinya cuma weekend ditolak).
- **R7 Tumpang tindih**: tidak boleh ada dua pengajuan `pending`/`approved` milik orang yang sama yang tanggalnya bertabrakan.
- **R8 Penolakan**: atasan wajib mengisi alasan saat menolak.
- **R9 Hak approve**: hanya atasan langsung yang boleh approve/tolak. Nggak bisa approve pengajuan sendiri.

## 5. Alur Status

```
pending ──approve──▶ approved
   │
   ├──reject───▶ rejected
   │
   └──cancel───▶ cancelled   (oleh karyawan pemilik)
```

Status `approved`, `rejected`, `cancelled` final, nggak bisa diubah lagi di v1.

## 6. User Stories

1. Sebagai karyawan, aku mau melihat sisa cuti tahunanku di dashboard, supaya tahu masih bisa cuti berapa hari.
2. Sebagai karyawan, aku mau mengisi form cuti (jenis, tanggal, alasan, lampiran kalau sakit) dan melihat jumlah hari terhitung sebelum submit.
3. Sebagai karyawan, aku mau melihat riwayat pengajuan beserta statusnya.
4. Sebagai karyawan, aku mau membatalkan pengajuan yang belum diproses.
5. Sebagai atasan, aku mau melihat daftar pengajuan `pending` dari timku.
6. Sebagai atasan, aku mau approve atau tolak (dengan alasan) dalam satu klik.

## 7. Halaman

| Route | Isi | Role |
|-------|-----|------|
| `/login` | Form username + password | Semua |
| `/` | Dashboard: kartu sisa saldo, 5 pengajuan terakhir, tombol "Ajukan Cuti" | Semua |
| `/cuti/baru` | Form pengajuan, preview jumlah hari | Semua |
| `/cuti` | Riwayat pengajuan sendiri + tombol batal | Semua |
| `/approval` | Daftar pengajuan `pending` bawahan, tombol approve/tolak | Atasan |

## 8. Model Data

```
users
  id            integer PK
  name          text
  username      text unique
  password_hash text      -- scrypt: salt:hash
  job_title     text
  department    text
  manager_id    integer FK → users.id, nullable

sessions
  id            text PK  -- token acak, disimpan di cookie
  user_id       integer FK → users.id
  expires_at    integer  -- epoch ms, 7 hari

leave_requests
  id               integer PK
  user_id          integer FK → users.id
  type             text  -- annual | sick | unpaid | maternity
  start_date       text  -- YYYY-MM-DD
  end_date         text
  days             integer  -- hasil R1, disimpan saat submit
  reason           text
  attachment_path  text nullable  -- wajib untuk sick
  status           text  -- pending | approved | rejected | cancelled
  reviewer_id      integer FK → users.id, nullable
  review_note      text nullable
  created_at       text
  reviewed_at      text nullable
```

Saldo **tidak disimpan** di tabel, tapi dihitung dari `leave_requests` (R3). Dengan begitu nggak ada data saldo yang bisa selisih.

### Seed data

- 1 Direktur (tanpa atasan)
- 2 Manager (atasan: Direktur)
- 5 Staf (masing-masing punya atasan salah satu Manager)
- Beberapa pengajuan contoh dengan status campuran

## 9. Stack

| Bagian | Pertemuan 1 (hari ini) | Pertemuan berikutnya |
|--------|------------------------|----------------------|
| Framework | Next.js (App Router) + TypeScript | Sama |
| UI | Tailwind CSS, komponen sendiri, mengikuti desain referensi dashboard HR | Sama |
| Database | SQLite file lokal via libSQL + Drizzle ORM | Turso (libSQL di cloud): cukup ganti `DATABASE_URL` + token |
| Login | Username + password, hash scrypt, tabel `sessions` | Sama |
| Hak akses | Dicek di server (server action / halaman) | Sama |
| Lampiran | Tabel `attachments` di database (BLOB, maks 2 MB) | Sama |
| Deploy | Jalan lokal saja | Vercel (atau hosting Node.js lain) |

Kenapa libSQL: driver yang sama jalan untuk file lokal dan Turso, dan Drizzle juga mendukung Postgres kalau nanti mau pindah ke Supabase. Nggak ada kode yang terkunci ke satu vendor.

## 10. Di Luar Scope v1

- Libur nasional & cuti bersama
- Approval 2 level (atasan → HR)
- Role HR/Admin, CRUD karyawan
- Notifikasi email/WA
- Carry-over saldo, syarat masa kerja 12 bulan
- Cuti setengah hari
- Cuti lintas tahun (kecuali cuti melahirkan)
- Edit pengajuan (batalkan lalu ajukan ulang)
- Deploy online

## 11. Kriteria Diterima

- [ ] Login dengan password salah → ditolak dengan pesan umum (nggak bilang username-nya ada atau tidak).
- [ ] Buka halaman apa pun tanpa login → dialihkan ke `/login`.
- [ ] Logout → sesi dihapus, kembali ke `/login`.
- [ ] Login sebagai Staf → dashboard menampilkan sisa saldo 12 (tanpa riwayat).
- [ ] Ajukan cuti tahunan Jumat–Senin → terhitung 2 hari.
- [ ] Ajukan cuti tahunan melebihi sisa saldo → ditolak dengan pesan jelas.
- [ ] Ajukan cuti sakit tanpa lampiran → ditolak.
- [ ] Ajukan cuti yang tanggalnya bertabrakan dengan pengajuan `pending` → ditolak.
- [ ] Cuti melahirkan mulai 1 Maret → tanggal selesai otomatis 31 Mei.
- [ ] Cuti melahirkan mulai 1 November → selesai 31 Januari tahun depan, tetap diterima.
- [ ] Login sebagai Manager → `/approval` hanya menampilkan pengajuan bawahan langsung.
- [ ] Approve cuti tahunan 2 hari → saldo karyawan turun jadi 10.
- [ ] Tolak tanpa alasan → nggak bisa.
- [ ] Staf membuka `/approval` → ditolak/redirect.
- [ ] Direktur ajukan cuti → langsung `approved`.
- [ ] Karyawan batalkan pengajuan `pending` → status `cancelled`, saldo nggak berubah.
