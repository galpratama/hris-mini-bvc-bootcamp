# Billing & Midtrans Sandbox

Status: v1 · 2026-12-18 · gateway: **Midtrans** (Mayar ditunda karena butuh KYC)

## Ringkasan

- **Harga:**
  - Bulanan: **Rp12.000 per karyawan aktif per bulan**.
  - Tahunan: **Rp10.000 per karyawan per bulan**, dibayar di muka, jadi hemat sekitar 17%.
  - Minimal 5 karyawan per tagihan.
- **Trial:** 14 hari gratis dimulai saat perusahaan mendaftar, tanpa kartu kredit.
- **Bayar:** admin membuka `/tagihan`, memilih paket, lalu diarahkan ke halaman Snap Midtrans (QRIS, VA, e-wallet, kartu).
- **Lunas:** Midtrans mengirim webhook ke `/api/billing/midtrans`. Server mengecek signature, **mengecek ulang status ke API Midtrans**, mencocokkan nominal, lalu memajukan `paid_until`.
- **Telat bayar:** 7 hari tenggang, setelah itu akun **dibatasi**. Data tetap bisa dilihat, tapi pengajuan cuti, approval dan tambah karyawan dikunci. Data tidak pernah dihapus.

## Kenapa harganya segini

- **Target:** tim 5–200 orang yang sekarang mengurus cuti lewat chat dan spreadsheet.
- **Harga per karyawan:** biaya tumbuh bersama tim. Tim 20 orang membayar Rp240.000/bulan, kira-kira biaya beberapa jam kerja admin HR untuk merekap cuti.
- **Minimal 5 karyawan (Rp60.000/bulan):** biaya pembayaran tetap per transaksi (misal VA ~Rp4.000) tetap kecil dibanding nominal tagihan.
- **Tahunan lebih murah:** mendorong pembayaran di muka dan mengurangi jumlah transaksi.
- **Satu paket, semua fitur:** halaman harga sederhana dan gampang dijelaskan di kelas.

Mengubah harga cukup di satu tempat: `PLANS` dan `MIN_SEATS` di [`lib/billing.ts`](../lib/billing.ts). Halaman marketing, `/tagihan`, syarat & ketentuan dan test ikut membaca nilai itu.

## Cara kerja

```
Admin di /tagihan ── pilih paket ──▶ startPayment (server action)
   │                                   1. hitung karyawan aktif → seats, amount
   │                                   2. pakai ulang tagihan pending yang sama kalau masih berlaku
   │                                   3. simpan billing_invoices (status pending, periode)
   │                                   4. POST Snap /snap/v1/transactions → redirect_url
   ▼
Halaman Snap Midtrans ── bayar ──▶ Midtrans
                                      │ HTTP notification
                                      ▼
                         POST /api/billing/midtrans
                           1. verifikasi signature SHA512(order_id+status_code+gross_amount+ServerKey)
                           2. simpan payment_events (audit)
                           3. GET /v2/{order_id}/status (jangan percaya body webhook)
                           4. settlement / capture+accept → nominal cocok → markPaid
                              (UPDATE … WHERE status='pending', lalu paid_until = max(lama, period_end))
```

- **Status langganan tidak disimpan sebagai kolom.** Status dihitung dari tanggal di `lib/billing.ts` (`billingStatus`):
  - `trial`: sekarang < `trial_ends_at` (atau `created_at` + 14 hari).
  - `active`: sekarang < `paid_until`.
  - `past_due`: masih dalam 7 hari setelah masa trial atau masa bayar habis.
  - `suspended`: sesudah itu.

  Karena itu tidak perlu cron job.
- **Periode baru** dimulai dari akhir masa trial atau masa yang sudah dibayar, atau dari hari ini kalau masa itu sudah lewat. Membayar lebih awal tidak menghilangkan sisa trial.
- **Saat `/tagihan` dibuka**, tagihan yang masih `pending` disinkronkan ke API status Midtrans. Ini penting di laptop karena webhook Midtrans tidak bisa menjangkau `localhost`, dan juga jadi cadangan kalau webhook terlambat.
- **Tagihan kedaluwarsa** dalam 24 jam. Snap expiry dibuat sama, jadi tagihan yang tidak dibayar berubah jadi `expired`.

## Setup Midtrans Sandbox

1. Daftar akun di https://dashboard.sandbox.midtrans.com (sandbox tidak butuh KYC).
2. Ambil **Server Key** di **Settings → Access Keys**. Formatnya `SB-Mid-server-…`.
3. Isi `.env` (lokal), jangan pernah di-commit:
   ```
   MIDTRANS_SERVER_KEY=SB-Mid-server-xxxxxxxx
   MIDTRANS_IS_PRODUCTION=false
   APP_URL=http://localhost:3000
   ```
   Kalau memakai `.env.development.local`, isi juga di sana, karena file itu dibaca lebih dulu oleh `next dev`.
4. Di Vercel (**Settings → Environment Variables**, centang Production dan Preview):
   - `MIDTRANS_SERVER_KEY` (sandbox dulu).
   - `MIDTRANS_IS_PRODUCTION=false`.
   - `APP_URL=https://hris-mini-bvc-bootcamp.vercel.app`.
5. Di dashboard sandbox Midtrans, buka **Settings → Payment → Notification URL**, lalu isi:
   ```
   https://hris-mini-bvc-bootcamp.vercel.app/api/billing/midtrans
   ```
   Webhook hanya bisa diterima oleh URL publik HTTPS. Di laptop, status tetap ter-update lewat sinkronisasi saat `/tagihan` dibuka.

Client Key **tidak dibutuhkan**, karena aplikasi memakai mode redirect Snap (`redirect_url`), bukan popup Snap.js.

## Cara uji di sandbox

1. Login sebagai admin, misalnya `rina@majujaya.test`, lalu buka `/tagihan` dan klik **Bayar bulanan**.
2. Di halaman Snap, pilih metode lalu bayar dengan simulator:
   - **QRIS / GoPay:** salin URL gambar QR ke [QRIS Simulator](https://simulator.sandbox.midtrans.com/v2/qris/index).
   - **Virtual account:** salin nomor VA ke simulator bank sandbox yang ditautkan di halaman Snap.
   - **Kartu:** pakai kartu uji dari [dokumentasi Midtrans](https://docs.midtrans.com/docs/testing-payment-on-sandbox).
3. Kembali ke `/tagihan`. Tagihan berubah jadi **Lunas** dan "Sudah dibayar sampai" maju sesuai periode.
4. Cek riwayat webhook di dashboard Midtrans: **Settings → Payment → View Notification History**.

## Keamanan

- **Body webhook tidak dipercaya.** Selain signature dicek, status selalu diambil ulang dari API Midtrans memakai server key.
- **Nominal dari Midtrans harus sama persis** dengan nominal tagihan. Kalau tidak, tagihan tidak dilunasi dan ada log error.
- **Pelunasan idempoten:** `UPDATE … WHERE status = 'pending'`. Notifikasi ganda tidak menambah masa langganan dua kali, dan `paid_until` tidak pernah mundur.
- **Hanya admin** perusahaan itu yang bisa membuat tagihan. `company_id` diambil dari sesi, nominal dihitung di server, dan input dari form hanya pilihan paket.
- **Server key** hanya dipakai di server, dan tidak pernah dicatat di log atau dikirim ke browser.

## Pindah ke production nanti

1. Selesaikan KYC Midtrans production.
2. Di Vercel, ganti `MIDTRANS_SERVER_KEY` dengan key production dan set `MIDTRANS_IS_PRODUCTION=true`.
3. Isi Notification URL yang sama di dashboard production Midtrans.
4. Lengkapi bagian bertanda kuning di `/syarat` dan `/privasi`, lalu minta konsultan hukum meninjaunya. Midtrans juga meminta halaman syarat, kebijakan pengembalian dana dan kontak saat verifikasi.

## Batasan yang perlu diputuskan sebelum dijual

- **Jumlah karyawan bisa "diakali".** Tagihan menghitung karyawan aktif **saat tagihan dibuat**. Admin bisa menonaktifkan sebagian karyawan, membayar dengan jumlah kecil, lalu mengaktifkan mereka lagi selama periode itu. Ini sesuai aturan "karyawan baru ditagih di periode berikutnya", tapi membuka celah bayar lebih murah. Pilihan perbaikan:
  1. Tagih berdasarkan jumlah karyawan aktif **tertinggi** selama periode berjalan.
  2. Saat periode berbayar, tolak penambahan atau aktivasi karyawan di atas jumlah yang sudah dibayar sampai ada tagihan tambahan.
  3. Buat tagihan tambahan prorata setiap kali jumlah karyawan naik.

  Untuk demo, celah ini sengaja dibiarkan dan dicatat di sini.
- **Pembayaran yang terlambat tetap dicatat.** Kalau Midtrans melaporkan lunas untuk tagihan yang sudah ditandai `expired`, tagihan tetap dilunasi dan masa langganan diperpanjang. Status `deny`/`failure` tidak langsung membuat tagihan kedaluwarsa, supaya pelanggan masih bisa mencoba ulang selama 24 jam.

## Tidak dibuat di v1

- Perpanjangan otomatis (auto-debit) dan email pengingat tagihan. Pengingat saat ini lewat banner di aplikasi.
- Tagihan tambahan (prorata) saat karyawan bertambah di tengah periode. Karyawan baru ditagih di periode berikutnya.
- Faktur pajak atau kuitansi PDF.
- Kode promo.
