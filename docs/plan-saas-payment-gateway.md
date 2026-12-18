# Rencana: HRIS Mini jadi SaaS berbayar

Status: Draft v1 · 2026-12-17 · Riset harga dan dokumentasi dicek per 17 Des 2026

> **Update 18 Des 2026:** demo memakai **Midtrans Sandbox**, sedangkan Mayar ditunda karena butuh KYC. Implementasi dan harga final ada di [billing-midtrans.md](billing-midtrans.md). Desain adapter di dokumen ini tetap berlaku.

## Kesimpulan

1. **Mulai dengan Mayar, pakai Invoice API, bukan fitur Membership.** Ini yang paling mudah. Integrasinya cukup 2 panggilan API + 1 webhook, sandbox-nya punya tombol "simulate payment", dan bisa dikerjakan dalam 1–2 hari.
2. **Bagian yang sulit bukan payment gateway-nya, tapi mengubah aplikasi jadi multi-perusahaan (multi-tenant)** plus logika langganan. Perkiraannya 2–3 minggu kerja, sedangkan integrasi gateway cuma sekitar 10% dari itu.
3. **Bikin lapisan adapter dari awal.** Logika langganan tetap di aplikasi, gateway cuma "pembuat tagihan + pengirim notifikasi lunas". Dengan begitu, menambah DOKU atau Midtrans nanti cukup 1 file adapter (2–4 hari), tanpa mengubah logika langganan.
4. **Untuk pelanggan Indonesia, langganan otomatis (auto-debit) hampir tidak relevan.** QRIS dan VA selalu butuh pelanggan membayar manual setiap periode. Polanya: aplikasi membuat invoice setiap bulan, lalu mengirim link bayar. Pola ini sama di semua gateway.

## Perbandingan payment gateway

Biaya di bawah per transaksi dan **belum termasuk PPN**.

| | **Mayar** | **DOKU** | **Midtrans** | **Xendit** |
|---|---|---|---|---|
| QRIS | 0,7% | 0,7% | 0,7% | lihat halaman biaya resmi |
| Virtual Account | Rp4.000 | Rp4.000 | Rp4.000 | lihat halaman biaya resmi |
| E-wallet | 1,5% (Jenius 2%) | mulai 1,5% | bervariasi | bervariasi |
| Kartu kredit | 2,6% + Rp2.000 | 2,8% + Rp2.000 | bervariasi | bervariasi |
| **Biaya platform tambahan** | **Ya: Invoicing 1,5% (Starter) / 1% (Business Rp349rb/bln) / 0% (Enterprise)**. Produk "Subscription" 4% / 3% / 0% | Tidak ada | Tidak ada | Ada biaya pemrosesan per transaksi |
| Biaya tarik dana | Rp2.775 per penarikan | sesuai paket payout | – | – |
| Langganan bawaan | Membership (terbatas, lihat catatan) | Tidak untuk QRIS/VA | Ya, untuk kartu & GoPay | Ya (Recurring Plans) |
| Verifikasi webhook | **Tidak ditandatangani**, pakai token rahasia di URL + cek ulang ke API | HMAC-SHA256 (Client-Id, Request-Id, Timestamp, Target, Digest) | SHA-512 `signature_key` | Header `x-callback-token` |
| Sandbox | Ada, ada tombol simulate | Ada | Ada | Ada |
| Kesulitan integrasi | **Mudah** | **Sedang** | Mudah–sedang | Mudah |
| Estimasi kerja | 1–2 hari | 2–4 hari | 1–2 hari | 1–2 hari |

### Catatan per gateway

**Mayar**
- Paling cepat dipakai.
- Membership punya dua batasan:
  - Satu email hanya bisa daftar sekali per paket.
  - Tidak ada jumlah (quantity), jadi tidak bisa menagih "25 karyawan" dalam satu checkout.
- Untuk SaaS dengan harga per karyawan, **pakai Invoice**. Invoice bisa berisi `jumlah × harga`, dan bisa dibuat berkali-kali untuk pelanggan yang sama.
- Webhook tidak ditandatangani, jadi sebelum langganan diaktifkan, server wajib (1) mengecek token rahasia dan (2) mengambil ulang status invoice dari API Mayar.
- Mayar punya dokumentasi "Merchant of Record". Kalau peran ini berlaku untuk SaaS, Mayar ikut menangani urusan penjualan atas nama kita. Perlu dikonfirmasi langsung ke Mayar.

**DOKU**
- Tidak ada biaya platform, jadi paling murah kalau volume sudah besar.
- Integrasinya lebih rumit karena setiap request dan notifikasi harus diberi dan dicek tanda tangan HMAC.
- Biaya tambahan Rp1.000 per transaksi untuk merchant baru, menurut perbandingan Startupik Mei 2026.

**Midtrans**
- Tarif QRIS/VA sama dengan DOKU.
- Snap (halaman checkout bawaan Midtrans) mudah dipasang.
- Langganan otomatis hanya untuk kartu dan GoPay.

**Xendit**
- API-nya rapi, ada Invoice API dan Recurring Plans.
- Menurut liputan Warta Ekonomi 2025, merchant harus berbentuk badan usaha.
- Tarif list-nya cenderung lebih tinggi tanpa negosiasi, jadi cek angka terbaru di halaman biaya resminya.

**Rekomendasi urutan:** Mayar (sekarang) → DOKU atau Midtrans (saat volume naik dan selisih biaya platform Mayar mulai terasa).

### Contoh hitungan biaya per invoice

Asumsi: satu perusahaan pelanggan membayar **Rp500.000/bulan**. Angka ini contoh, bukan usulan harga.

| Gateway | QRIS | Virtual Account |
|---|---|---|
| Mayar Starter (Invoicing 1,5%) | Rp3.500 + Rp7.500 = **Rp11.000** | Rp4.000 + Rp7.500 = **Rp11.500** |
| Mayar Business (Invoicing 1%) | Rp3.500 + Rp5.000 = **Rp8.500** | Rp4.000 + Rp5.000 = **Rp9.000** |
| DOKU / Midtrans | **Rp3.500** | **Rp4.000** |

- Paket Mayar Business (Rp349rb/bln) baru menguntungkan dibanding Starter kalau omzet invoice di atas sekitar **Rp70 juta/bulan**: selisih 0,5% × Rp70 jt = Rp350rb.
- Mayar bisa dibuat membebankan biaya channel + admin ke pembeli: **Settings → Payment Methods**.

## Perubahan aplikasi agar jadi SaaS

Saat ini aplikasi dirancang untuk **satu perusahaan**. Yang harus berubah:

| Area | Sekarang | Untuk SaaS |
|---|---|---|
| Data | Semua karyawan dalam satu ruang | Tabel `companies`, dan setiap user punya `company_id`. **Semua query wajib difilter per perusahaan.** Contoh: dashboard "Siapa cuti bulan ini" dan daftar departemen saat ini membaca seluruh data |
| Username | Unik secara global | Login pakai email (unik global), atau username unik per perusahaan |
| Akun | Hanya dari seed | Halaman daftar: buat perusahaan + akun admin pertama |
| Peran | Karyawan, atasan | Tambah **admin perusahaan**: kelola karyawan, atur atasan, lihat tagihan |
| Kelola karyawan | Tidak ada | Tambah, edit, nonaktifkan karyawan, undang lewat email, reset password |
| Langganan | Tidak ada | Paket, status langganan, invoice, pembatasan fitur saat menunggak |
| Email | Tidak ada | Undangan, reset password, tagihan & pengingat (gateway bisa membantu untuk tagihan) |
| Jadwal | Tidak ada | Job harian (Vercel Schedules) untuk membuat invoice perpanjangan dan menandai tunggakan |

### Desain billing (tidak bergantung gateway)

```
companies       id, name, owner_user_id, created_at
subscriptions   company_id, plan, seats, status (trialing|active|past_due|suspended|cancelled),
                current_period_end, trial_ends_at
billing_invoices id, company_id, kind (new|renewal|upgrade), seats, amount_idr, status (pending|paid|expired),
                provider (mayar|doku|...), provider_ref, payment_url, expires_at, paid_at
payment_events  provider, event_id, received_at, raw_json   -- jejak audit + idempotensi
```

Alur satu periode:

1. Job harian berjalan **H-7 sebelum `current_period_end`**: buat `billing_invoices` (renewal), lalu `adapter.createInvoice()` untuk mendapatkan `payment_url`, lalu kirim email ke admin.
2. Admin membayar lewat QRIS/VA di halaman gateway.
3. Gateway mengirim webhook ke `/api/billing/webhook/[provider]`.
4. Server memproses webhook:
   - Verifikasi pengirim.
   - Cek ulang status ke API gateway.
   - Pastikan nominal cocok.
   - Pastikan event belum pernah diproses (idempotensi).
   - Ubah invoice jadi `paid`, lalu majukan `current_period_end` 1 bulan.
5. Kalau lewat jatuh tempo, status jadi `past_due` dan aplikasi masih bisa dipakai, dengan banner pengingat. **Grace period 7 hari**, setelah itu status jadi `suspended`: aplikasi hanya bisa dibaca dan pengajuan baru dikunci. Data tidak pernah dihapus.

Adapter (satu file per gateway):

```ts
interface PaymentProvider {
  createInvoice(input: { invoiceId: string; amountIdr: number; description: string;
    customer: { name: string; email: string; mobile: string }; expiresAt: Date; redirectUrl: string }):
    Promise<{ providerRef: string; paymentUrl: string }>
  verifyWebhook(req: Request): Promise<{ eventId: string; providerRef: string; paid: boolean; amountIdr: number }>
}
```

Untuk tes lokal dan demo kelas, sediakan juga provider `manual` (tombol "tandai lunas" khusus developer), supaya alur billing bisa dites tanpa akun gateway.

## Fase kerja

Setiap fase bisa diserahkan ke engineer atau agent yang berbeda.

| Fase | Isi | Bergantung pada | Estimasi |
|---|---|---|---|
| **0. Keputusan bisnis** | Harga & paket (per karyawan? minimum?), lama trial, badan usaha penjual, daftar & verifikasi akun Mayar (sandbox + production) | – | Galih |
| **1–2. Multi-tenant, signup & admin** | Detail lengkap di [prd-multi-tenant.md](prd-multi-tenant.md): `companies` + `company_id` di users, login email, daftar perusahaan, kelola karyawan oleh admin, test isolasi, pengaman seed production. Undangan via email ditunda | – | ~4,5 hari |
| **3. Inti billing** | Tabel billing, status langganan, trial, pembatasan fitur saat `suspended`, halaman Tagihan, provider `manual` | 1 | 3–4 hari |
| **4. Adapter Mayar** | `createInvoice` + webhook (token + cek ulang API + idempotensi), tes di sandbox | 3 | 1–2 hari |
| **5. Perpanjangan & pengingat** | Job harian (Vercel Schedules), invoice H-7, `past_due`, grace period, email pengingat | 3, 4 | 2–3 hari |
| **6. Adapter DOKU / Midtrans** (opsional) | Satu file adapter + verifikasi tanda tangan | 3 | 2–4 hari |
| **7. Legal & rilis** | Syarat & ketentuan, kebijakan privasi, pendaftaran PSE, uji keamanan ulang (OWASP), uji pembayaran sungguhan nominal kecil | 1–5 | 1 minggu (paralel) |

- **Bisa dikerjakan paralel:** Fase 2 dan 3 setelah Fase 1 selesai, Fase 6 kapan saja setelah Fase 3, Fase 7 sejak awal.
- **Total jalur kritis:** sekitar 2–3 minggu kerja (1 → 3 → 4 → 5), di luar urusan legal dan verifikasi akun gateway.

## Risiko & hal yang wajib dijaga

- **Kebocoran data antar-perusahaan** adalah risiko terbesar di SaaS HR. Setiap query harus difilter per perusahaan, dan harus ada test otomatis yang mencoba mengakses data perusahaan lain.
- **Data HR termasuk data pribadi**, dan cuti sakit termasuk data kesehatan (UU PDP). Butuh kebijakan privasi, perjanjian pemrosesan data dengan pelanggan, dan prosedur hapus/ekspor data.
- **Webhook Mayar tanpa tanda tangan.** Jangan pernah mengaktifkan langganan hanya karena ada webhook masuk. Selalu cek ulang status invoice ke API Mayar.
- **Pajak:** omzet di atas Rp4,8 miliar/tahun wajib PKP dan menerbitkan faktur pajak. Biaya gateway di atas belum termasuk PPN.
- **PSE:** layanan digital yang melayani pengguna di Indonesia wajib terdaftar sebagai Penyelenggara Sistem Elektronik.
- **Ketergantungan vendor** tetap rendah: database libSQL/Turso bisa dipindah, dan gateway dibungkus adapter.

## Yang perlu Galih putuskan sebelum Fase 1

1. Model harga: per karyawan aktif per bulan, atau paket tetap (misal sampai 30 karyawan)?
2. Ada trial gratis? Berapa hari?
3. Dijual atas nama badan usaha apa (perorangan, CV, PT)? Ini memengaruhi syarat verifikasi gateway.
4. Pembayaran tahunan dengan diskon, atau bulanan saja dulu?

## Sumber

- Biaya & produk Mayar: https://docs.mayar.id/mor/fees, https://mayar.id/pricing
- Webhook Mayar: https://docs.mayar.id/integration/webhook
- Panduan integrasi Mayar untuk SaaS, termasuk batasan Membership dan webhook tanpa tanda tangan: https://ahmadrosid.com/blog/integrating-mayar-id-payments
- Biaya DOKU: https://www.doku.com/harga
- Tanda tangan notifikasi DOKU: https://developers.doku.com/get-started-with-doku-api/notification/best-practice
- Biaya Midtrans: https://midtrans.com/id/biaya
- Langganan Midtrans: https://docs.midtrans.com/reference/create-subscription
- Langganan Xendit: https://docs.xendit.co/docs/how-subscriptions-work
- Biaya Xendit: https://www.xendit.co/id/biaya/
- Perbandingan biaya Midtrans/DOKU/Xendit (Mei 2026): https://startupik.com/payment-gateway-for-startups-in-indonesia/
- Syarat badan usaha Xendit: https://id.investing.com/news/stock-market-news/perbandingan-payment-gateway-indonesia-2025-midtrans-vs-xendit-vs-doku-untuk-pemilik-usaha-2872849
