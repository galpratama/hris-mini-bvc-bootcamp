# PRD: Multi-tenant (banyak perusahaan dalam satu aplikasi)

Status: Draft v1 · 2026-12-17
Prasyarat untuk: integrasi payment gateway ([plan-saas-payment-gateway.md](plan-saas-payment-gateway.md), Fase 1–2)
Konteks: aplikasi demo bootcamp. **Pilih yang paling sederhana dan tetap aman.**

## 1. Ringkasan

Saat ini HRIS Mini hanya untuk satu perusahaan. Supaya bisa dijual sebagai SaaS, satu aplikasi dan satu database harus bisa melayani banyak perusahaan, dan **karyawan satu perusahaan tidak boleh melihat atau mengubah data perusahaan lain**.

Cara paling sederhana: tambah tabel `companies` dan kolom `company_id` di tabel `users`. Data lain (pengajuan cuti, lampiran, sesi) sudah selalu terikat ke user, jadi ikut terisolasi lewat user-nya.

Yang dibangun:

1. Perusahaan bisa **daftar sendiri** (perusahaan + akun admin pertama).
2. **Admin perusahaan** bisa mengelola karyawannya: tambah, edit, atur atasan, nonaktifkan, reset password.
3. **Login pakai email**, karena username seperti "budi" pasti bentrok antar-perusahaan.
4. **Semua tampilan dan aksi hanya menyentuh data perusahaan sendiri.**

Fitur cuti (pengajuan, approval, saldo, lampiran) **tidak berubah**.

## 2. Prinsip "sesimpel mungkin"

| Dibuat | Sengaja tidak dibuat (dan alasannya) |
|---|---|
| Satu database, satu skema, kolom `company_id` | Database atau skema terpisah per perusahaan: rumit, tidak perlu untuk skala demo |
| Perusahaan dikenali dari user yang login | Subdomain per perusahaan (`majujaya.app.com`): butuh DNS & routing tambahan |
| `company_id` hanya di `users` | `company_id` di setiap tabel: data dobel yang harus dijaga konsisten |
| Admin mengisi password awal karyawan, lalu memberikannya sendiri | Undangan & reset password via email: butuh layanan email |
| 2 peran: `admin` dan `employee` | Sistem peran/izin yang bisa diatur sendiri |
| Nonaktifkan karyawan (soft delete) | Hapus permanen: berisiko menghapus riwayat cuti |
| Departemen tetap berupa teks bebas | Tabel departemen terpisah |
| Satu user = satu perusahaan | Satu orang di banyak perusahaan |

## 3. Istilah

- **Perusahaan (tenant):** satu pelanggan SaaS, satu baris di tabel `companies`.
- **Admin:** user dengan `role = admin`, bisa mengelola karyawan di perusahaannya. Admin juga tetap karyawan yang bisa mengajukan cuti.
- **Atasan:** user yang menjadi `manager_id` user lain. Tidak ada kolom khusus, sama seperti sekarang.
- **Nonaktif:** user dengan `active = false`. Tidak bisa login dan tidak muncul di daftar pilihan, tapi riwayatnya tetap tersimpan.

## 4. Audit kode saat ini

Semua query di `lib/data.ts`, `app/actions.ts` dan `app/lampiran/[id]/route.ts` sudah diperiksa:

| Query / aksi | Filter saat ini | Bocor lintas perusahaan? | Tindakan |
|---|---|---|---|
| `getAnnualUsage(userId)` | user sendiri | Tidak | – |
| `hasOverlap(userId)` | user sendiri | Tidak | – |
| `getMyRequests(userId)` | user sendiri | Tidak | – |
| `countSubordinates(managerId)` | bawahan langsung | Tidak, **selama atasan selalu satu perusahaan** (aturan T4) | – |
| `countPendingForManager(managerId)` | bawahan langsung | Tidak (T4) | – |
| `getTeamRequests(managerId)` | bawahan langsung | Tidak (T4) | – |
| `reviewLeave` (setujui/tolak) | cek `managerId === user.id` | Tidak (T4) | – |
| `cancelLeave` | cek pemilik | Tidak | – |
| `/lampiran/[id]` | pemilik atau atasannya | Tidak (T4) | – |
| **`getLeavesInRange`** (dashboard "Siapa cuti bulan ini?") | **tidak ada** | **Ya, semua perusahaan** | Tambah filter `company_id` |
| **`getDepartments`** (sidebar) | **tidak ada** | **Ya, semua perusahaan** | Tambah filter `company_id` |
| **`login`** | `username` global | Ya, bentrok nama | Ganti ke email |
| `db/seed.ts` | – | – | Seed 2 perusahaan |

**Kesimpulan:** isolasi data cukup dijaga dengan dua hal:

1. Filter `company_id` di query yang membaca banyak user sekaligus.
2. Aturan bahwa atasan selalu dari perusahaan yang sama (T4).

## 5. Model data

```
companies                        -- BARU
  id            integer PK
  name          text NOT NULL
  created_at    text NOT NULL

users                            -- DIUBAH
  id            integer PK
  company_id    integer NOT NULL FK → companies.id     -- BARU
  name          text NOT NULL
  email         text NOT NULL UNIQUE                   -- menggantikan username, disimpan huruf kecil
  password_hash text NOT NULL
  role          text NOT NULL DEFAULT 'employee'       -- BARU: admin | employee
  active        integer NOT NULL DEFAULT 1             -- BARU: 1 aktif, 0 nonaktif
  job_title     text NOT NULL
  department    text NOT NULL
  manager_id    integer FK → users.id, nullable        -- wajib satu perusahaan (T4)

leave_requests, attachments, sessions, login_failures   -- TIDAK BERUBAH
```

Index: `users(company_id)`.

## 6. Peran & hak akses

| Aksi | Karyawan | Atasan | Admin |
|---|---|---|---|
| Ajukan, lihat, batalkan cuti sendiri | ✓ | ✓ | ✓ |
| Setujui/tolak cuti bawahan langsung | – | ✓ | ✓ (kalau jadi atasan) |
| Lihat "Siapa cuti bulan ini" | ✓ perusahaan sendiri | ✓ | ✓ |
| Lihat daftar karyawan `/karyawan` | – | – | ✓ |
| Tambah/edit karyawan, atur atasan & peran | – | – | ✓ |
| Reset password karyawan | – | – | ✓ |
| Nonaktifkan / aktifkan lagi karyawan | – | – | ✓ |
| Lihat cuti karyawan yang bukan bawahannya | – | – | – (tidak ada di v1) |

Admin **tidak otomatis** bisa menyetujui semua cuti. Approval tetap hanya oleh atasan langsung.

## 7. Alur

### 7.1 Daftar perusahaan baru

```
/daftar → isi form → validasi → buat company + user admin → login otomatis → dashboard
```

Isi form:

| Field | Aturan |
|---|---|
| Nama perusahaan | wajib, 2–100 karakter |
| Nama lengkap | wajib, maks 100 |
| Jabatan | wajib, default "Pemilik" |
| Email | wajib, format email, belum dipakai (dicek tanpa membedakan huruf besar-kecil) |
| Password | wajib, minimal 8 karakter |

Hasilnya:
- User pertama: `role = admin`, `manager_id = null`, departemen "Manajemen".
- Karena tidak punya atasan, cutinya langsung disetujui (aturan yang sudah ada).
- Pembuatan company dan user dilakukan dalam **satu transaksi**, supaya tidak ada perusahaan tanpa admin.

### 7.2 Login

- Field: **email** + password. Rate limit yang sudah ada tetap dipakai, kuncinya diganti dari username ke email.
- User nonaktif ditolak dengan pesan yang sama seperti password salah: "Email atau password salah."

### 7.3 Admin menambah karyawan

```
/karyawan → "Tambah karyawan" → isi form → simpan → admin menyampaikan email + password awal ke karyawan (di luar aplikasi)
```

| Field | Aturan |
|---|---|
| Nama | wajib |
| Email | wajib, unik |
| Jabatan | wajib |
| Departemen | wajib. Input teks dengan saran dari departemen yang sudah ada |
| Atasan | pilih dari karyawan **aktif di perusahaan yang sama**, atau "Tanpa atasan". Kalau tanpa atasan, muncul peringatan "cuti orang ini akan langsung disetujui" |
| Peran | Karyawan / Admin |
| Password awal | wajib saat tambah, minimal 8 karakter |

### 7.4 Admin mengedit karyawan

- Field sama seperti 7.3, kecuali password.
- Reset password lewat tombol terpisah: isi password baru, lalu semua sesi user itu dihapus.

### 7.5 Admin menonaktifkan karyawan

- Ditolak kalau:
  - Karyawan itu masih atasan dari karyawan aktif lain: "Pindahkan dulu bawahannya ke atasan lain."
  - Karyawan itu dirinya sendiri.
  - Karyawan itu admin aktif terakhir.
- Kalau berhasil:
  - `active = 0`.
  - Semua sesinya dihapus.
  - Pengajuan cutinya yang masih `pending` jadi `cancelled`.
- Mengaktifkan lagi: `active = 1`. Password dan atasan tetap seperti sebelumnya.

## 8. Halaman

| Halaman | Status | Isi |
|---|---|---|
| `/login` | Diubah | Field "Email" menggantikan "Username". Ada link "Daftarkan perusahaan" |
| `/daftar` | **Baru** | Form 7.1, tampilan sama dengan halaman login |
| `/karyawan` | **Baru, khusus admin** | Tabel karyawan perusahaan sendiri: nama, email, jabatan, departemen, atasan, peran, status. Ada filter "tampilkan yang nonaktif" dan tombol "Tambah karyawan" |
| `/karyawan/baru` | **Baru, khusus admin** | Form 7.3 |
| `/karyawan/[id]` | **Baru, khusus admin** | Form edit 7.4, reset password, nonaktifkan/aktifkan |
| Sidebar | Diubah | Nama perusahaan di atas kartu user. Menu "Karyawan" hanya untuk admin. Daftar departemen hanya dari perusahaan sendiri |
| Dashboard | Diubah | "Siapa cuti bulan ini" hanya perusahaan sendiri. Kalau admin belum punya karyawan lain: kartu ajakan "Tambahkan karyawan pertamamu" |

Halaman lain (ajukan cuti, riwayat, approval) **tidak berubah**.

Gaya UI: sama dengan halaman yang sudah ada (kartu putih, aksen biru, tabel seperti "Pengajuan terakhir").

## 9. Aturan bisnis baru

- **T1:** Setiap user milik tepat satu perusahaan, dan `company_id` tidak bisa diubah lewat aplikasi.
- **T2:** Email unik di seluruh aplikasi, disimpan huruf kecil dan tanpa spasi di awal/akhir.
- **T3:** Perusahaan diambil **hanya dari user yang login di server**, tidak pernah dari form, URL atau cookie lain.
- **T4:** `manager_id` wajib user **aktif di perusahaan yang sama**. Dicek di server setiap kali tambah/edit.
- **T5:** Atasan tidak boleh membentuk lingkaran (A atasan B, B atasan A, dan seterusnya), dan user tidak boleh jadi atasan dirinya sendiri. Dicek dengan menelusuri rantai atasan saat menyimpan.
- **T6:** Setiap halaman/aksi `/karyawan` mengecek `role = admin` **dan** bahwa user yang diedit ada di perusahaan yang sama. Kalau tidak, hasilnya 404, bukan 403, supaya keberadaan data perusahaan lain tidak terungkap.
- **T7:** Minimal satu admin aktif per perusahaan (lihat 7.5).
- **T8:** User nonaktif tidak bisa login, sesinya dihapus, dan tidak muncul sebagai pilihan atasan.
- **T9:** Password baru (daftar, tambah, reset) minimal 8 karakter dan di-hash dengan scrypt seperti sekarang.
- **T10:** Admin yang menurunkan perannya sendiri jadi karyawan tetap tunduk pada T7.

## 10. Aturan isolasi data (wajib diikuti setiap kode baru)

1. Query yang mengambil **banyak user** (daftar karyawan, departemen, "siapa cuti", pilihan atasan) **wajib** memakai `where users.company_id = currentUser.companyId`.
2. Query yang mengambil **satu record berdasarkan id dari request** (karyawan, pengajuan, lampiran) **wajib** dicek kepemilikan atau perusahaannya sebelum dipakai.
3. Fungsi di `lib/data.ts` yang butuh filter perusahaan menerima `companyId` sebagai parameter wajib, bukan opsional.
4. Ada **test isolasi otomatis**:
   - Buat 2 perusahaan.
   - Panggil setiap fungsi data sebagai user perusahaan A.
   - Pastikan tidak ada data perusahaan B yang ikut terbawa.

## 11. Migrasi & data demo

Ini aplikasi demo, jadi **data direset lewat seed**, tanpa skrip migrasi data:

1. Ubah skema, lalu `npm run db:push`. Kolom `NOT NULL` baru di tabel yang sudah berisi akan memicu peringatan kehilangan data, jadi konfirmasi.
2. `npm run db:seed` dengan 2 perusahaan:

| Perusahaan | User | Catatan |
|---|---|---|
| **PT Maju Jaya** | 8 orang seperti sekarang. `rina@majujaya.test` = admin | Data cuti contoh seperti sekarang |
| **CV Sinar Abadi** | `agus@sinarabadi.test` (admin, pemilik), `lina@sinarabadi.test`, `tono@sinarabadi.test` (staf, atasan: agus) | 1 cuti disetujui di bulan berjalan, 1 pending. Dipakai untuk membuktikan isolasi |

- Domain `.test` dipakai karena khusus untuk pengujian dan tidak bisa menerima email sungguhan.
- Password semua akun tetap dari `SEED_PASSWORD`.
- **Database Turso production ikut direset**, dan password tetap dari `SEED_PASSWORD` di `.env`.

## 12. Kriteria diterima

**Daftar & login**
- [ ] Daftar perusahaan baru langsung masuk ke dashboard sebagai admin. Sidebar menampilkan nama perusahaannya.
- [ ] Daftar dengan email yang sudah dipakai (termasuk beda huruf besar-kecil) ditolak.
- [ ] Login pakai email berhasil. Login dengan username lama tidak bisa.
- [ ] User nonaktif tidak bisa login, dan pesannya sama dengan password salah.

**Isolasi**
- [ ] Login sebagai `lina@sinarabadi.test`: dashboard "Siapa cuti" hanya berisi orang CV Sinar Abadi.
- [ ] Sidebar Lina hanya menampilkan departemen CV Sinar Abadi.
- [ ] Admin PT Maju Jaya membuka `/karyawan/<id user CV Sinar Abadi>`: hasilnya 404.
- [ ] Admin mengirim form edit dengan `manager_id` milik perusahaan lain (lewat devtools): ditolak.
- [ ] `/lampiran/<id>` milik perusahaan lain: 404.
- [ ] Test isolasi otomatis lolos.

**Kelola karyawan**
- [ ] Admin menambah karyawan, karyawan itu bisa login dan mengajukan cuti ke atasan yang dipilih.
- [ ] Karyawan biasa membuka `/karyawan`: dialihkan ke dashboard.
- [ ] Membuat lingkaran atasan ditolak.
- [ ] Menonaktifkan karyawan yang masih punya bawahan aktif ditolak.
- [ ] Menonaktifkan diri sendiri atau admin terakhir ditolak.
- [ ] Setelah dinonaktifkan: tidak bisa login, cuti pending-nya jadi `cancelled`, dan dia tidak muncul di pilihan atasan.
- [ ] Reset password: password lama tidak berlaku, dan sesi aktif user itu ikut keluar.

**Tidak ada regresi**
- [ ] Semua kriteria di [prd-cuti.md](prd-cuti.md) tetap lolos.
- [ ] `npm test`, `tsc`, `eslint` dan `next build` bersih.

## 13. Urutan implementasi

| Langkah | Isi | Estimasi |
|---|---|---|
| 1 | Skema: `companies`, kolom baru di `users`. Seed 2 perusahaan. `db:push` | 0,5 hari |
| 2 | Login pakai email. Rate limit berbasis email | 0,25 hari |
| 3 | Filter `company_id` di `getLeavesInRange` & `getDepartments`. Test isolasi otomatis | 0,5 hari |
| 4 | Halaman `/daftar` + aksi daftar (transaksi) | 0,5 hari |
| 5 | Halaman `/karyawan` (daftar, tambah, edit, reset password, nonaktifkan) + aturan T4–T8 | 1,5 hari |
| 6 | Sidebar (nama perusahaan, menu admin), kartu ajakan di dashboard | 0,25 hari |
| 7 | Uji semua kriteria di browser, audit keamanan ulang untuk bagian baru | 0,5 hari |

**Total: sekitar 4 hari kerja.** Langkah 3 dan 4 bisa paralel setelah langkah 1–2. Langkah 5 butuh langkah 1.

## 14. Di luar scope (v1)

- Undangan dan reset password lewat email ("lupa password" mandiri).
- Ganti password sendiri oleh karyawan. Kandidat kuat untuk v1.1 karena kecil.
- Super-admin platform (melihat semua perusahaan). Untuk sementara lewat akses database langsung.
- Ubah nama perusahaan, logo, zona waktu, kuota cuti per perusahaan. Kuota tetap 12 hari untuk semua.
- Hapus perusahaan dan ekspor data.
- Satu orang di banyak perusahaan.
- Batas jumlah pendaftaran per IP. Risiko spam pendaftaran diterima untuk demo, dan perlu ditambah sebelum dibuka luas.
- Langganan & pembayaran, dibahas di dokumen terpisah.

## 15. Jembatan ke billing

Setelah PRD ini selesai, billing cukup:
- Menambah tabel `subscriptions` dan `billing_invoices` yang merujuk `companies.id`.
- Satu pengecekan status langganan di layout aplikasi.

Jumlah "seat" untuk tagihan = jumlah user **aktif** per `company_id`. Itu sebabnya fitur nonaktifkan karyawan (bukan hapus) dibuat sekarang.
