# Audit keamanan: OWASP Top 10 (2021)

Tanggal: 2026-12-17 · Cakupan: seluruh kode di repo, konfigurasi Next.js, database Turso, project Vercel `hris-mini-bvc-bootcamp`.

## Ringkasan

| Tingkat | Jumlah | Status |
|---------|--------|--------|
| Kritis | 1 | Diperbaiki |
| Tinggi | 1 | Diperbaiki |
| Sedang | 3 | Diperbaiki |
| Rendah | 3 | Diperbaiki |
| Dicatat, belum diperbaiki | 3 | Lihat bagian akhir |

## Temuan

### 1. Kritis: password demo publik berlaku di database production (A07 Identification & Authentication Failures, A05 Security Misconfiguration)

- **Masalah:** repo publik, dan `.env.example` berisi `SEED_PASSWORD` yang dipakai untuk semua akun di Turso, termasuk Direktur. Siapa pun yang membaca repo bisa login ke aplikasi yang sudah publik di Vercel.
- **Perbaikan:**
  - Password semua akun di Turso diganti dengan password acak 20 karakter, disimpan di `.env` lokal (tidak di-commit). Semua sesi lama dihapus.
  - `.env.example` tidak lagi berisi password.
  - `db:seed` menolak `SEED_PASSWORD` yang kosong atau kurang dari 12 karakter.
- **Sisa risiko:** password lama tetap ada di riwayat Git, jadi jangan dipakai lagi di mana pun.

### 2. Tinggi: login tanpa batas percobaan (A07, A04 Insecure Design)

- **Masalah:** password bisa ditebak terus-menerus (brute force).
- **Perbaikan:** tabel `login_failures` + `lib/login-guard.ts`, dengan dua batas dalam jendela 15 menit:
  - Maksimal 5 gagal per username + IP. Ini membatasi satu penyerang.
  - Maksimal 30 gagal per username dari IP mana pun. Ini membatasi serangan dari banyak IP, dan batasnya sengaja longgar supaya akun korban tidak gampang dikunci orang lain.
- **Catatan IP:** di Vercel, header `x-forwarded-for` ditulis ulang oleh Vercel sendiri, jadi IP tidak bisa dipalsukan dari client. Di luar Vercel, IP harus diambil dari proxy yang dipercaya.

### 3. Sedang: jenis cuti sakit terlihat oleh semua karyawan (A01 Broken Access Control, data kesehatan / UU PDP)

- **Masalah:** kartu "Siapa cuti bulan ini?" di dashboard menampilkan jenis cuti (termasuk cuti sakit dan melahirkan) milik semua karyawan.
- **Perbaikan:** untuk cuti orang lain hanya tampil "Cuti". Jenis cuti hanya terlihat untuk cuti milik sendiri. Atasan tetap melihat detail lengkap di halaman approval.

### 4. Sedang: jenis file lampiran dipercaya dari browser (A03 Injection, A08 Software & Data Integrity Failures)

- **Masalah:** validasi memakai `file.type` yang dikirim browser dan bisa dipalsukan, misalnya HTML yang diberi label `image/png`.
- **Perbaikan:**
  - Jenis file dicek dari isi file (magic bytes PNG, JPEG, PDF) lewat `detectAttachmentType`, dan sudah ada unit test-nya.
  - Lampiran disajikan dengan `Content-Security-Policy: sandbox`, `nosniff` dan `Cache-Control: private, no-store`.

### 5. Sedang: header keamanan HTTP belum ada (A05)

- **Perbaikan:** di `next.config.ts` ditambahkan:
  - `X-Frame-Options: DENY`, mencegah clickjacking pada tombol Setujui/Tolak.
  - `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`.
  - `poweredByHeader: false`.

### 6. Rendah: alasan penolakan tanpa batas panjang (A04)

- **Perbaikan:** maksimal 500 karakter, sama seperti alasan pengajuan.

### 7. Rendah: sesi kedaluwarsa tidak pernah dihapus (A07)

- **Perbaikan:** sesi yang kedaluwarsa dibersihkan setiap kali ada login baru.

### 8. Rendah: login gagal tidak tercatat (A09 Security Logging & Monitoring Failures)

- **Perbaikan:** setiap login gagal dicatat (`console.warn`) dan terlihat di runtime log Vercel. Username hanya dicatat kalau akunnya terdaftar, karena orang kadang salah mengetik password di kolom username. Password tidak pernah dicatat.

## Sudah aman (tidak perlu diubah)

| OWASP | Yang dicek | Hasil |
|-------|------------|-------|
| A01 | Approve/tolak hanya atasan langsung, batal hanya pemilik, lampiran hanya pemilik/atasan, halaman `/approval` | Dicek di server pada setiap aksi |
| A02 | Hash password, token sesi, cookie | scrypt + salt, token acak 256-bit (yang disimpan di DB hash SHA-256-nya), cookie `httpOnly` + `secure` + `SameSite=Lax` |
| A03 | SQL injection, XSS | Semua query lewat Drizzle (parameterized). React meng-escape output dan tidak ada `dangerouslySetInnerHTML` |
| A07 | Enumerasi username | Pesan error sama, dan waktu verifikasi disamakan dengan dummy hash |
| CSRF | Server Actions | Next.js mencocokkan header `Origin`, ditambah cookie `SameSite=Lax` |
| A10 | SSRF | Aplikasi tidak melakukan request keluar berdasarkan input pengguna |
| A06 | `npm audit --omit=dev` | 0 kerentanan di dependensi production |

## Dicatat, belum diperbaiki

- **A06:** 4 kerentanan sedang di `esbuild`, lewat `drizzle-kit`. Ini hanya dipakai di laptop saat development, tidak ikut ter-deploy. Akan hilang saat `drizzle-kit` merilis versi yang memperbaruinya.
- **A05:** belum ada Content-Security-Policy untuk seluruh halaman. CSP di Next.js butuh nonce di middleware/proxy, dan perubahan ini lebih besar dari temuan lain. Risiko XSS saat ini rendah karena tidak ada HTML mentah dari pengguna.
- **A07:** belum ada fitur ganti password dan kebijakan kekuatan password per pengguna. Semua akun masih memakai satu password dari seed. Sebelum dipakai karyawan sungguhan, setiap orang perlu password sendiri.
