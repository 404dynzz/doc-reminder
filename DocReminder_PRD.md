# PRD DocReminder — Pengingat Masa Berlaku Dokumen
### Product Requirements Document FINAL

| Item | Isi |
|---|---|
| Nama produk | DocReminder |
| Tagline | Pengingat Masa Berlaku KTP, SIM, STNK, dan Paspor |
| Tanggal | 28 Nov 2026 |
| Status | FINAL, dikunci Aldino 28 Nov 2026 |
| Repo | `doc-reminder` (GitHub publik) |
| Stack | Next.js App Router + TypeScript, Node.js Route Handlers, Prisma + PostgreSQL 16, Docker (app + db) |
| Penulis | Aldino Julianto, NIM 2371020125 |
| Acuan tugas | Panduan Tugas & Rubrik Proyek Pemrograman, API, dan Docker (diunggah 27 Nov 2026) |
| Acuan desain | `design.md` buatan Aldino (diunggah 28 Nov 2026, 16:44 WIB) — FigureAI Style Reference. PRD §11 disesuaikan dengan `design.md` itu. File `DESIGN.md` draf asisten bukan acuan final. |

> Catatan: PRD ini disusun dari seluruh diskusi 27–28 Nov 2026. Nama lama di draf awal adalah DokumenKu. Nama final adalah DocReminder. File starter pack lama (Laravel + MySQL) sudah tidak dipakai.

---

## 1. Latar Belakang dan Masalah

Dokumen penting seperti KTP, SIM, STNK, dan Paspor punya masa berlaku. Masalahnya, masa berlaku itu tidak terlihat setiap hari. Pemilik baru sadar saat dokumen sudah mati — saat ditilang karena SIM/STNK kedaluwarsa, saat mau dipakai untuk urusan resmi, atau saat mau berangkat dan paspor ternyata sudah habis.

Tidak ada sistem pengingat yang sederhana untuk masalah ini. Kalender tidak tahu aturan masa berlaku tiap dokumen. Catatan kertas mudah hilang. Aplikasi pengingat umum tidak tahu SIM itu 5 tahun dan KTP itu seumur hidup.

DocReminder dibuat untuk masalah itu: satu tempat untuk mencatat dokumen, melihat sisa harinya, dan tahu mana yang segera habis, sebelum terlambat.

## 2. Tujuan Produk

1. Pengguna bisa mencatat dokumennya dalam satu daftar, tanpa login.
2. Sistem menghitung sisa hari dan status tiap dokumen secara otomatis.
3. Pengguna langsung melihat mana yang Segera Habis, Kedaluwarsa, Aktif, dan Seumur Hidup.
4. Pengguna bisa menambah jenis dokumen sendiri, bukan hanya 4 jenis bawaan.
5. Semua logika masa berlaku dijelaskan lewat OOP yang bisa didemokan di video.

## 3. Pengguna

Satu pengguna: pemilik dokumen. Tanpa login, tanpa multi-user, tanpa peran Admin/Pegawai/Pimpinan.

Ini bukan sistem instansi. Ini sistem pribadi yang jalan lokal di komputer pengguna. Login tidak diminta panduan dan hanya menambah kerja.

## 4. Ruang Lingkup

### 4.1 Yang dibuat (in-scope, Level 1)

- CRUD dokumen: tambah, lihat daftar, lihat detail, ubah, hapus.
- 4 jenis bawaan: KTP, SIM, STNK, PASPOR.
- Jenis custom: tambah jenis baru lewat API dan UI, contoh Sertifikat TOEFL.
- Hitung tanggal habis lewat subclass OOP.
- Tanggal habis hybrid: auto preview + bisa diedit manual + validasi server.
- Hitung sisa hari dan status otomatis, tidak disimpan di database.
- Filter status, filter jenis, search, sorting sisa hari, pagination.
- Ringkasan jumlah per status lewat Map.
- Validasi input dengan status 400, 404, 500 yang bisa didemokan.
- Dashboard web satu halaman + form tambah/ubah.
- Dockerfile + docker-compose app + PostgreSQL, jalan lokal di `http://localhost:3000`.

### 4.2 Yang TIDAK dibuat (out-of-scope)

- Login, registrasi, multi-user, hak akses.
- Upload foto/scan dokumen, OCR.
- Notifikasi push, email, WhatsApp, alarm.
- Deploy publik ke internet (Vercel/VPS). Deployment publik tanpa login akan menampilkan dokumen yang sama ke semua orang, jadi tidak aman. Produk ini lokal saja.
- Pajak STNK tahunan (hanya tanggal habis STNK 5 tahun yang dilacak).
- Pembayaran, denda, atau integrasi ke sistem pemerintah (SIMPEGNAS, SIASN, dan lain-lain tidak terkait).

Semua yang di atas dicatat sebagai pengembangan lanjutan di README, bukan janji fitur.

## 5. Kebutuhan Fungsional

| Kode | Kebutuhan | Keterangan |
|---|---|---|
| FR-01 | Tambah dokumen | Input jenis, nama, nomor, tanggal terbit, masa berlaku tahun. Server menghitung tanggal habis. |
| FR-02 | Lihat daftar dokumen | Daftar lengkap dengan sisa hari dan status tiap item. |
| FR-03 | Lihat detail dokumen | Satu dokumen berdasarkan id. |
| FR-04 | Ubah dokumen | Ubah nama, nomor, tanggal terbit, masa berlaku, atau tanggal habis manual. Tanggal habis dihitung ulang dan divalidasi ulang. |
| FR-05 | Hapus dokumen | Hapus berdasarkan id. |
| FR-06 | Tambah jenis dokumen custom | Input nama, masa berlaku tahun, atau seumur hidup. |
| FR-07 | Lihat daftar jenis dokumen | Daftar jenis bawaan + custom. |
| FR-08 | Hitung sisa hari otomatis | `sisa_hari = tanggal_habis - hari_ini`, dalam hari. |
| FR-09 | Tentukan status otomatis | Lihat §7.2. |
| FR-10 | Filter status Segera Habis | Hanya tampilkan H-30 dan H-7. |
| FR-11 | Filter jenis | Filter berdasarkan KTP / SIM / STNK / PASPOR / CUSTOM. |
| FR-12 | Search dokumen | Cari berdasarkan nama atau nomor dokumen. |
| FR-13 | Sorting sisa hari | Daftar Segera Habis diurutkan dari sisa hari terkecil (paling mendesak di atas). |
| FR-14 | Ringkasan jumlah per status | `GET /api/dokumen/ringkasan`, hitung pakai Map. |
| FR-15 | Pagination | `?page=&limit=`, respons berisi meta total dan halaman. |
| FR-16 | Validasi input | Input kosong, tipe data salah, dan masa berlaku di luar aturan → 400. |
| FR-17 | Tanggal habis hybrid | Form auto-isi preview, pengguna boleh edit manual, server validasi lewat subclass. |
| FR-18 | Hitung tanggal habis lewat OOP | Server memanggil `hitungTanggalHabis()` subclass, bukan hitung di handler. |
| FR-19 | Validasi tanggal habis manual | Tanggal habis manual harus cocok aturan subclass, kalau tidak → 400. |
| FR-20 | Tampilkan 5 kartu statistik | Total, Aktif, Segera Habis, Kedaluwarsa, Seumur Hidup. |

## 6. Kebutuhan Non-Fungsional

| Kode | Kebutuhan | Target |
|---|---|---|
| NFR-01 | Performa | Daftar 100 dokumen dimuat di bawah 1 detik di lokal. |
| NFR-02 | Keandalan | Aplikasi tidak crash saat database mati — error 500 ditangkap try-catch dan dikembalikan sebagai JSON. |
| NFR-03 | Keamanan data | Data demo wajib fiktif. Jangan pernah pakai NIK, nomor SIM/STNK, atau nomor paspor asli di repo, seed, atau video. Password database hanya di `.env`, tidak di-commit. |
| NFR-04 | Portabilitas | Jalan di Docker dengan satu perintah `docker compose up --build`, tanpa instalasi manual di host. |
| NFR-05 | Keterbacaan | Nama, status, dan sisa hari mudah dibaca. Status pakai label bahasa Indonesia yang jelas, bukan kode. |
| NFR-06 | Konsistensi | Status selalu dihitung dari tanggal habis, bukan disimpan. Tidak ada status yang kedaluwarsa karena lupa di-update. |
| NFR-07 | Video | Demo bisa direkam 10–15 menit, min 720p, dengan skenario error yang bisa dipicu sendiri tanpa internet. |

## 7. Aturan Bisnis

### 7.1 Aturan masa berlaku (BR-01 sampai BR-05)

| Jenis | Aturan tanggal habis | Validasi tanggal habis manual |
|---|---|---|
| KTP | Seumur hidup, `tanggal_habis = NULL` | Harus null, kalau diisi → 400 |
| SIM | Tanggal terbit + 5 tahun | Selisih harus 5 tahun, kalau tidak → 400 |
| STNK | Tanggal terbit + 5 tahun (plat) | Selisih harus 5 tahun, kalau tidak → 400 |
| PASPOR | Tanggal terbit + 5 atau 10 tahun | Selisih harus 5 atau 10 tahun, kalau tidak → 400 |
| CUSTOM | Tanggal terbit + masa berlaku jenis itu | Selisih harus sama dengan masa berlaku jenis itu, kalau tidak → 400 |

Catatan jujur yang harus disampaikan di video: SIM dan STNK sama-sama 5 tahun, jadi aturan hitungnya identik. Pembeda hitung yang nyata adalah KTP (null) dan Paspor (5/10 tahun). Jangan klaim keempat aturan semuanya beda.

### 7.2 Aturan status (BR-06)

- `tanggal_habis IS NULL` → Seumur Hidup
- `sisa_hari < 0` → Kedaluwarsa
- `0 <= sisa_hari <= 7` → Segera Habis (H-7)
- `8 <= sisa_hari <= 30` → Segera Habis (H-30)
- `sisa_hari > 30` → Aktif

`sisa_hari = tanggal_habis - hari_ini` (dalam hari; negatif kalau sudah lewat).

Diverifikasi per 28 Nov 2026: SIM 2026-12-10 = 12 hari, STNK 2026-06-01 = -180 hari, Paspor 2028-03-20 = 478 hari, Sertifikat TOEFL 2027-08-15 = 260 hari.

### 7.3 Aturan tanggal habis hybrid (BR-07)

1. Saat pengguna memilih jenis dan mengisi tanggal terbit, form memanggil `hitungTanggalHabis()` lewat API preview atau logika yang sama di frontend untuk menampilkan preview.
2. Pengguna boleh centang "Saya tahu tanggal habisnya" dan edit tanggal habis secara manual.
3. Server tetap validasi tanggal habis manual lewat `validasiTanggalHabis()` subclass. Kalau tidak cocok aturan, kembalikan 400.
4. Klien TIDAK boleh mengirim tanggal habis langsung tanpa validasi server. Kalau tanggal habis dikirim langsung tanpa lewat subclass, method OOP itu tidak terpakai di alur API.

### 7.4 Aturan jenis custom (BR-08)

- Nama jenis custom harus unik.
- Masa berlaku tahun harus bilangan bulat positif, atau null kalau seumur hidup.
- Jenis bawaan (KTP, SIM, STNK, PASPOR) tidak boleh dihapus atau diubah masa berlakunya lewat API.
- Dokumen custom memakai subclass `DokumenUmum`, bukan subclass bawaan.

## 8. Model Data

### 8.1 Tabel `jenis_dokumen`

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | Int, PK, auto-increment | |
| nama | String, unique | mis. "Sertifikat TOEFL" |
| masa_berlaku_tahun | Int, nullable | null kalau seumur hidup |
| is_seumur_hidup | Boolean, default false | |
| is_bawaan | Boolean, default false | true untuk 4 jenis bawaan |
| created_at / updated_at | DateTime | |

Seed jenis bawaan: KTP (seumur hidup), SIM (5), STNK (5), PASPOR (5/10, masa berlaku dipilih saat tambah dokumen).

### 8.2 Tabel `dokumen`

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | Int, PK, auto-increment | |
| jenis_id | Int, FK ke jenis_dokumen | |
| jenis | String | denormalisasi untuk filter cepat: 'KTP' / 'SIM' / 'STNK' / 'PASPOR' / 'CUSTOM' |
| nama_dokumen | String(100) | mis. "SIM A", "STNK Motor Beat" |
| nomor_dokumen | String(50) | fiktif saja |
| tanggal_terbit | DateTime, nullable | boleh kosong untuk KTP |
| tanggal_habis | DateTime, nullable | NULL hanya untuk KTP |
| created_at / updated_at | DateTime | |

Status dan sisa hari TIDAK disimpan — dihitung di class, supaya selalu benar.

### 8.3 Prisma Schema

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model JenisDokumen {
  id                 Int       @id @default(autoincrement())
  nama               String    @unique
  masaBerlakuTahun   Int?
  isSeumurHidup      Boolean   @default(false)
  isBawaan           Boolean   @default(false)
  dokumen            Dokumen[]
  createdAt          DateTime  @default(now())
  updatedAt          DateTime  @updatedAt
}

model Dokumen {
  id              Int          @id @default(autoincrement())
  jenisId         Int
  jenis           String
  namaDokumen     String
  nomorDokumen    String
  tanggalTerbit   DateTime?
  tanggalHabis    DateTime?
  jenisDokumen    JenisDokumen @relation(fields: [jenisId], references: [id])
  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt
}
```

## 9. Desain OOP

File yang disarankan: `src/lib/dokumen/Dokumen.ts` + subclass + `src/lib/dokumen/factory.ts`.

### 9.1 Class

- `Dokumen` (abstract): properti `tanggalHabis` protected (encapsulation); method `hitungSisaHari()`, `tentukanStatus()`, `hitungTanggalHabis()` (abstract), `validasiTanggalHabis(tanggalHabis: Date | null): boolean` (abstract).
- `KtpDokumen extends Dokumen`: `hitungTanggalHabis()` mengembalikan `null`. Validasi: tanggal habis harus null.
- `SimDokumen extends Dokumen`: tanggal terbit + 5 tahun.
- `StnkDokumen extends Dokumen`: tanggal terbit + 5 tahun.
- `PasporDokumen extends Dokumen`: tanggal terbit + 5 atau 10 tahun.
- `DokumenUmum extends Dokumen`: tanggal terbit + `masaBerlakuTahun` dari tabel `jenis_dokumen`.

### 9.2 Factory

`createDokumen(jenis, tanggalTerbit, masaBerlakuTahun)` mengembalikan instance subclass yang tepat. Route Handler memanggil factory ini, bukan `if` berulang di handler.

### 9.3 Pilar OOP yang dipenuhi

- Encapsulation: `tanggalHabis` tidak diubah langsung dari luar, hanya lewat method.
- Inheritance: 5 subclass mewarisi `Dokumen`.
- Polymorphism: override `hitungTanggalHabis()` dan `validasiTanggalHabis()` di tiap subclass.
- Abstraction: class `Dokumen` abstract, tidak bisa di-instance langsung.

Panduan meminta minimal 2 pilar. Di sini ada 3 pilar yang jelas (Encapsulation, Inheritance, Polymorphism). Sebut 3 pilar di video.

### 9.4 Struktur data

- `Dokumen[]` untuk daftar.
- `Map<string, number>` untuk hitung jumlah per status di ringkasan.
- Sorting `sisa_hari` ascending untuk daftar Segera Habis.

## 10. Spesifikasi API

Base URL lokal: `http://localhost:3000/api`
Format: JSON di semua endpoint. Sukses: `{ success: true, data: ... }`. Error: `{ success: false, error: { code, message } }`.

### 10.1 Daftar endpoint

| Method & path | Fungsi | Respons sukses |
|---|---|---|
| `GET /api/dokumen` | Daftar semua dokumen + `sisa_hari` + `status`. Query: `?search=&status=&jenis=&page=&limit=` | 200 |
| `GET /api/dokumen/ringkasan` | Hitung jumlah per status via Map | 200 |
| `GET /api/dokumen?status=segera-habis` | Filter pengingat H-30/H-7, diurutkan sisa hari terkecil | 200 |
| `GET /api/dokumen/{id}` | Satu dokumen | 200 |
| `POST /api/dokumen` | Tambah dokumen (lihat §10.2) | 201 |
| `PUT /api/dokumen/{id}` | Ubah dokumen, hitung ulang dan validasi ulang | 200 |
| `DELETE /api/dokumen/{id}` | Hapus dokumen | 200 |
| `GET /api/jenis-dokumen` | Daftar jenis (bawaan + custom) | 200 |
| `POST /api/jenis-dokumen` | Tambah jenis custom | 201 |

### 10.2 Contoh request dan response

POST `/api/dokumen` — request:

```json
{
  "jenis": "SIM",
  "nama_dokumen": "SIM A",
  "nomor_dokumen": "SIM-2021-0001",
  "tanggal_terbit": "2021-12-10",
  "masa_berlaku_tahun": 5
}
```

POST — response 201:

```json
{
  "success": true,
  "data": {
    "id": 2,
    "jenis": "SIM",
    "nama_dokumen": "SIM A",
    "nomor_dokumen": "SIM-2021-0001",
    "tanggal_terbit": "2021-12-10",
    "tanggal_habis": "2026-12-10",
    "sisa_hari": 12,
    "status": "Segera Habis"
  }
}
```

GET `/api/dokumen/ringkasan` — response 200:

```json
{
  "success": true,
  "data": {
    "total": 5,
    "aktif": 2,
    "segera_habis": 1,
    "kedaluwarsa": 1,
    "seumur_hidup": 1
  }
}
```

### 10.3 Error handling

Di Next.js, validasi gagal langsung bisa dikembalikan sebagai 400 dari Route Handler — tidak ada masalah 422 bawaan seperti di Laravel. Panduan hanya menyebut 400 sebagai contoh ("misalnya: 400…"), jadi 400 di sini konsisten dengan rencana dan demo.

| Skenario | Respons |
|---|---|
| POST tanpa `nama_dokumen` | 400 Bad Request, `{ success: false, error: { code: "VALIDATION_ERROR", message: "nama_dokumen wajib diisi" } }` |
| POST `masa_berlaku_tahun` 0, negatif, atau Paspor 7 tahun | 400 Bad Request |
| POST `tanggal_habis` manual tidak cocok aturan subclass (mis. SIM 3 tahun) | 400 Bad Request |
| POST `tanggal_terbit` berisi teks bukan tanggal | 400 Bad Request |
| GET/PUT/DELETE id tidak ada (mis. `/api/dokumen/999`) | 404 Not Found |
| Matikan container PostgreSQL lalu GET `/api/dokumen` | 500 Internal Server Error, ditangkap try-catch, aplikasi tidak crash |

Semua error bisa dipicu sendiri tanpa internet.

## 11. Desain Antarmuka (UI) — disesuaikan dengan `design.md` Aldino (FigureAI)

Acuan tampilan final adalah `design.md` buatan Aldino (diunggah 28 Nov 2026, 16:44 WIB) — FigureAI Style Reference. Bagian ini adalah adaptasi `design.md` itu ke dashboard DocReminder, bukan desain baru. Kalau ada konflik antara §11 lama dan `design.md`, `design.md` yang menang.

Satu halaman utama, tanpa login, dibuka langsung di `http://localhost:3000`.

### 11.0 Prinsip FigureAI yang dipakai

- Kanvas utama Lab White `#ffffff`, teks utama Figure Black `#0c0c0c`, teks sekunder Machine Gray `#6d6d6d`, garis 1px Calibration Gray `#cecece`, permukaan gelap Absolute Black `#000000` hanya untuk chapter media / hero gelap, bukan untuk dashboard sehari-hari.
- Jangan pakai warna aksen jenuh, gradient, atau warna status yang berwarna-warni (hijau/kuning/merah/biru). Ini aturan Don't yang eksplisit di `design.md`. Jadi warna biru `#2563EB`, hijau, kuning, dan merah di §11 lama DIBATALKAN.
- Tipografi: display / navigasi / angka teknis pakai PP Neue Machina (pengganti: Space Grotesk), 400, uppercase untuk label. Body / form / tombol pakai Neue Haas Grotesk (pengganti: Inter), 400/500.
- Spacing: base unit 4px, element gap 20px, card padding 32px, section gap 40px.
- Radius: tombol 24px (pill hitam), input 0px (kotak, garis bawah 1px hitam), gambar 0px, panel konten 12px, link 8px.
- Elevasi: tanpa bayangan berat, tanpa kartu mengambang. Pisahkan bagian lewat ruang putih, batas gambar, dan garis 1px.

### 11.1 Header

- Header 98px, latar Lab White `#ffffff`, bukan transparan di atas hero (dashboard bukan landing page). Judul "DOCREMINDER" dalam PP Neue Machina 14px uppercase, +0.28px tracking, Figure Black, di kiri. Enam label navigasi tidak dipakai — dashboard hanya satu halaman.
- Subtitle di bawah judul, Neue Haas Grotesk 16px/24px, Machine Gray: "Pengingat Masa Berlaku KTP, SIM, STNK, dan Paspor".
- Kanan: tombol Black Pill Button — isi Figure Black `#0c0c0c`, teks Lab White Neue Haas Grotesk 14px/16.8px, 500, radius 24px, padding 0px 32px, untuk "+ Tambah Dokumen". Tombol sekunder "+ Jenis Baru" pakai Underlined Contact Control — latar transparan, teks Figure Black 14px/16.8px 500, tanpa isi, dengan garis bawah / border 1px Figure Black, radius 0px.
- Pemisah header dengan konten: garis 1px Calibration Gray `#cecece`.

### 11.2 Kartu statistik (5 kartu) — sebagai Technical Specification Rail

Total, Aktif, Segera Habis, Kedaluwarsa, Seumur Hidup. Angka diambil dari `GET /api/dokumen/ringkasan`.

- Tiap baris rail: label kanan-atas Machine Gray, nilai PP Neue Machina 52px/57.72px, 400, Figure Black, rata kanan, dipisah garis 1px Calibration Gray. Ini mengikuti komponen Technical Specification Rail dan Technical Statistic di `design.md`.
- Label status ditulis uppercase PP Neue Machina 14px, +0.28px tracking, bukan badge berwarna. Angka 52px itu angka teknisnya.
- Jangan pakai latar hijau/kuning/merah untuk kartu. Bedakan status lewat label uppercase + angka + posisi, bukan lewat warna jenuh.
- Animasi masuk (kalau Motion dipakai): fade + naik, stagger 0.05 detik per kartu.

### 11.3 Status — adaptasi penting dari `design.md`

`design.md` melarang warna status yang berwarna-warni. Jadi status di DocReminder TIDAK lagi pakai hijau untuk Aktif, kuning untuk Segera Habis, merah untuk Kedaluwarsa, dan ungu untuk Seumur Hidup.

Sebagai gantinya, status dibedakan lewat tipografi dan isi hitam-putih:

- Label status: PP Neue Machina 14px uppercase, Figure Black `#0c0c0c`, tracking +0.28px. Contoh: "AKTIF", "SEGERA HABIS", "KEDALUWARSA", "SEUMUR HIDUP".
- Kedaluwarsa: label di dalam pill hitam (Figure Black fill, teks Lab White) supaya paling menonjol, karena itu yang paling mendesak. Ini satu-satunya pill hitam untuk status.
- Segera Habis: label dengan border 1px Figure Black, teks Figure Black, latar Lab White.
- Aktif: label teks Figure Black tanpa border, dengan angka sisa hari Machine Gray di sampingnya.
- Seumur Hidup: label teks Machine Gray, karena tidak ada tanggal habis.
- Sisa hari selalu tampil sebagai angka teknis PP Neue Machina, mis. "12 HARI", "-180 HARI", "478 HARI". Jangan sembunyikan status di balik tooltip saja.

Ini menjaga keterbacaan status (NFR-05) tanpa melanggar larangan warna di `design.md`.

### 11.4 Filter dan search

- Search box: Contact Text Input — latar transparan, radius 0px, tanpa padding internal, teks hitam 14px Neue Haas Grotesk, garis bawah 1px hitam. Jangan pakai kotak abu-abu berisi. Placeholder: "Cari nama atau nomor dokumen..."
- Filter status dan jenis: dropdown dengan label uppercase PP Neue Machina 14px, Figure Black, dipisah garis 1px Calibration Gray. Pilihan: Semua / Aktif / Segera Habis / Kedaluwarsa / Seumur Hidup, dan Semua / KTP / SIM / STNK / PASPOR / CUSTOM.

### 11.5 Tabel dokumen

Kolom: Nama Dokumen, Jenis, Nomor, Tanggal Terbit, Tanggal Habis, Sisa Hari, Status, Aksi.

- Header tabel: PP Neue Machina 14px uppercase, Machine Gray, dipisah garis 1px Calibration Gray.
- Isi tabel: Neue Haas Grotesk 16px/24px, Figure Black. Nomor dokumen pakai gaya teknis, mis. `SIM-2021-0001`.
- Jenis custom diberi label "CUSTOM • 2 THN" dalam PP Neue Machina 14px uppercase, Machine Gray, bukan badge ungu.
- Baris dipisah garis 1px Calibration Gray, tanpa bayangan. Hover: latar Lab White tetap, hanya garis bawah yang menebal — jangan pakai latar abu-abu berat.
- Baris Segera Habis diurutkan dari sisa hari terkecil.
- Aksi Ubah: Underlined Contact Control (teks Figure Black, garis bawah 1px). Aksi Hapus: teks Figure Black dengan garis bawah 1px, bukan tombol merah.

### 11.6 Form tambah/ubah dokumen (hybrid)

- Judul form: Editorial Section Heading — Neue Haas Grotesk 22px/24.2px, 400, Figure Black, sentence-case, mis. "Tambah Dokumen".
- Field: Contact Text Input — transparan, radius 0px, teks hitam 14px, garis bawah 1px hitam. Jangan pakai kotak abu-abu berisi.
- Urutan field sama seperti sebelumnya: dropdown jenis, nama, nomor, tanggal terbit, masa berlaku tahun (Paspor: 5 atau 10; KTP: disembunyikan), preview tanggal habis, checkbox "Saya tahu tanggal habisnya" untuk edit manual.
- Preview tanggal habis: teks teknis PP Neue Machina, mis. "PREVIEW: 10 DES 2026", Machine Gray untuk label, Figure Black untuk nilai.
- Tombol Simpan: Black Pill Button (Figure Black fill, Lab White, 24px radius, 0px 32px padding). Tombol Batal: Underlined Contact Control (transparan, garis bawah 1px).
- Kalau server kembalikan 400, tampilkan pesan error di bawah field yang salah, teks Neue Haas Grotesk 14px, Figure Black, dengan garis bawah 1px hitam — jangan pakai teks merah jenuh.

### 11.7 Data contoh di UI

Data yang sama di semua layar (supaya konsisten di video): KTP Aldino (contoh), SIM A, STNK Motor Beat, Paspor Biasa, Sertifikat TOEFL. Semua nomor fiktif.

Tanggal ditampilkan dengan format Indonesia (10 Des 2026), bukan format ISO di UI.

## 12. Arsitektur Sistem

```
[Browser / UI Next.js]
        |
        v
[Route Handlers: app/api/dokumen/route.ts, [id]/route.ts, ringkasan, jenis-dokumen]
        |
        v
[Factory: createDokumen() -> subclass Dokumen]
        |
        v
[Prisma Client]
        |
        v
[PostgreSQL 16 di container db]
```

- Frontend dan backend dalam satu proyek Next.js.
- Route Handler yang pakai Prisma HARUS jalan di Node.js runtime (default), bukan Edge.
- Status dan sisa hari dihitung di class, bukan di database dan bukan di frontend saja.
- Database tidak menyimpan status — status selalu benar tanpa update berkala.

## 13. Teknologi

- Next.js App Router + TypeScript
- Node.js (Route Handlers)
- Prisma ORM
- PostgreSQL 16 (`postgres:16-alpine`)
- Docker: Dockerfile Node multi-stage + `docker-compose.yml` (app + db)
- GitHub publik, minimal 5 commit bertahap (rencana 8 commit, lihat §15)

## 14. Docker

### 14.1 Dockerfile (ringkas)

Multi-stage `node:20-alpine`: `npm ci` → `prisma generate` → `npm run build` → `npm start`, `EXPOSE 3000`.

### 14.2 docker-compose.yml (ringkas)

- `app`: build dari Dockerfile, port `3000:3000`, `DATABASE_URL=postgresql://docreminder:rahasia@db:5432/docreminder?schema=public`, `depends_on` db dengan `condition: service_healthy`.
- `db`: `postgres:16-alpine`, `POSTGRES_USER=docreminder`, `POSTGRES_PASSWORD=rahasia`, `POSTGRES_DB=docreminder`, volume `pgdata`, healthcheck `pg_isready -U docreminder`.

Password `rahasia` hanya contoh demo. Untuk repo, pakai `.env` dan jangan commit password asli. Jangan jalankan `docker compose down -v` kalau tidak mau data hilang — itu menghapus volume `pgdata`. `docker compose down` biasa atau `docker compose stop` aman, data tetap tersimpan.

Perintah demo:

```bash
docker compose up --build
# lalu buka http://localhost:3000 dan http://localhost:3000/api/dokumen
```

## 15. Praktik Git — Riwayat Commit Harus Terstruktur (Detail)

Ketentuan dari Panduan Tugas: riwayat commit harus terstruktur, minimal 5 commit bertahap dengan pesan commit yang jelas, bukan 1 kali upload langsung jadi. Ketentuan ini masuk rubrik Docker/GitHub 20% dan ditunjukkan di video bagian Kode & GitHub (1:00–5:30).

Repo publik: `doc-reminder`. Jangan upload sekaligus jadi.

### 15.1 Aturan pesan commit

- Format: `<tipe>: <deskripsi singkat dalam bahasa Inggris, huruf kecil di awal>` — contoh: `feat: Prisma schema dokumen + jenis_dokumen + seeder data fiktif`.
- Tipe yang dipakai: `init` (awal proyek), `feat` (fitur baru), `chore` (Docker, config, README), `docs` (dokumentasi / link video).
- Pesan harus jelas apa yang berubah, bukan "update", "fix", "final", "tugas", atau "commit 1". Dosen harus paham isi commit hanya dari pesannya.
- Satu commit, satu langkah yang jelas. Jangan campur OOP + API + Docker dalam satu commit.
- Commit dan push tiap kali satu langkah selesai dan teruji, jangan tunggu semua selesai baru push.

### 15.2 Rencana 8 commit — detail per commit

| # | Pesan commit | File / isi utama | Uji setelah commit |
|---|---|---|---|
| 1 | `init: struktur proyek Next.js + README + .gitignore` | `create-next-app` TypeScript + Tailwind + App Router, `.gitignore`, `.env.example`, README awal | `npm run dev` jalan, halaman awal tampil |
| 2 | `feat: Prisma schema dokumen + jenis_dokumen + seeder data fiktif` | `prisma/schema.prisma`, `prisma/seed.ts`, 4 jenis bawaan + 5 dokumen fiktif | `npx prisma migrate dev`, `npx prisma db seed`, cek tabel terisi, sisa hari SIM 12, STNK -180, Paspor 478, TOEFL 260 |
| 3 | `feat: class Dokumen dan subkelas KTP/SIM/STNK/Paspor/DokumenUmum (OOP) + factory` | `src/lib/dokumen/Dokumen.ts`, 5 subclass, `factory.ts` | Uji Node: KTP → null + Seumur Hidup, SIM 2021-12-10 → 2026-12-10, Paspor 7 tahun → ditolak |
| 4 | `feat: REST API CRUD dokumen + jenis custom + validasi + hitung status + ringkasan` | `app/api/dokumen/route.ts`, `[id]/route.ts`, `ringkasan/route.ts`, `jenis-dokumen/route.ts` | POST SIM valid → 201, POST Paspor 7 tahun → 400, GET 999 → 404, ringkasan total 5 |
| 5 | `feat: error handling try-catch (400/404/500) + search/filter/sorting` | Try-catch di semua Route Handler, query `?search=&status=&jenis=&page=&limit=`, sorting sisa hari | TC-03–TC-08 lolos, matikan db → 500 lalu nyalakan lagi |
| 6 | `feat: halaman utama Next.js (dashboard, tabel, form hybrid)` | `app/page.tsx`, `DokumenTable.tsx`, `DokumenForm.tsx`, sesuai `design.md` FigureAI Aldino | TC-01, TC-09–TC-12 lolos di browser, 5 kartu tampil |
| 7 | `chore: Dockerfile + docker-compose.yml (app + PostgreSQL) + README final` | `Dockerfile`, `docker-compose.yml`, README final | `docker build` tanpa error, `docker compose up --build` jalan di `http://localhost:3000` |
| 8 | `docs: tautan video tutorial` | README ditambah link video Drive | Link video bisa dibuka dengan akses "Siapa saja yang memiliki link" |

Commit 9 opsional, hanya kalau animasi dikunci: `feat: animasi Motion untuk kartu dan hover (polish UI)`. Kalau tidak dikunci, commit 9 tidak dibuat.

### 15.3 Yang dilarang

- Jangan 1 kali upload langsung jadi. Itu melanggar ketentuan minimal 5 commit bertahap.
- Jangan commit file `.env` dengan password asli, `node_modules`, atau `.next`.
- Jangan commit data asli (NIK, nomor SIM/STNK/paspor asli).
- Jangan ubah riwayat dengan `rebase` atau `force push` setelah push ke GitHub, kecuali benar-benar perlu dan Aldino setuju. Riwayat harus terlihat bertahap apa adanya.
- Jangan pakai pesan commit yang tidak jelas: "update", "fix bug", "final", "tugas selesai".

### 15.4 Cara verifikasi riwayat (untuk video dan dosen)

- Di GitHub, tab Commits harus menunjukkan 8 baris (atau lebih) dengan tanggal bertahap, bukan 1 baris di hari yang sama.
- Di video 1:00–5:30, tunjukkan `git log --oneline` di terminal dan riwayat commit di GitHub. Jelaskan tiap commit dalam 1 kalimat.
- Perintah cek lokal:
  ```bash
  git log --oneline
  git status
  ```

## 16. Data Seed Fiktif

| jenis | nama_dokumen | nomor_dokumen | tanggal_terbit | tanggal_habis | status per 28 Nov 2026 |
|---|---|---|---|---|---|
| KTP | KTP Aldino (contoh) | 187xxxxxxxxxxx | 2020-01-15 | NULL | Seumur Hidup |
| SIM | SIM A | SIM-2021-0001 | 2021-12-10 | 2026-12-10 | Segera Habis (12 hari) |
| STNK | STNK Motor Beat | STNK-2019-0002 | 2021-06-01 | 2026-06-01 | Kedaluwarsa (-180 hari) |
| PASPOR | Paspor Biasa | P-0000001 | 2023-03-20 | 2028-03-20 | Aktif (478 hari) |
| CUSTOM | Sertifikat TOEFL | TOEFL-2024-001 | 2025-08-15 | 2027-08-15 | Aktif (260 hari) |

Sisa hari di atas diverifikasi dengan perhitungan tanggal per 28 Nov 2026. Sesuaikan tanggal seed saat demo supaya keempat status bawaan tetap tampil sekaligus.

## 17. Skenario Pengujian (Black Box)

| ID | Skenario | Harapan |
|---|---|---|
| TC-01 | Buka dashboard | 5 kartu statistik tampil, tabel tampil dengan 5 baris seed. |
| TC-02 | POST dokumen valid (SIM, 5 tahun) | 201, tanggal habis = tanggal terbit + 5 tahun, status terhitung benar. |
| TC-03 | POST tanpa nama_dokumen | 400, pesan validasi. |
| TC-04 | POST Paspor 7 tahun | 400, masa berlaku tidak diizinkan. |
| TC-05 | POST SIM dengan tanggal habis manual 3 tahun | 400, tanggal habis tidak cocok aturan subclass. |
| TC-06 | GET `/api/dokumen/999` | 404. |
| TC-07 | Matikan PostgreSQL, GET `/api/dokumen` | 500, aplikasi tidak crash, pesan JSON. |
| TC-08 | Filter status=segera-habis | Hanya H-30 dan H-7, diurutkan sisa hari terkecil. |
| TC-09 | POST jenis custom (Sertifikat TOEFL, 2 tahun), lalu POST dokumen custom itu | 201 untuk jenis dan dokumen, tanggal habis = terbit + 2 tahun. |
| TC-10 | PUT ubah tanggal terbit SIM | Tanggal habis dihitung ulang, status berubah kalau perlu. |
| TC-11 | DELETE dokumen, lalu GET id yang sama | 404. |
| TC-12 | GET `/api/dokumen/ringkasan` | Jumlah per status sesuai tabel. |
| TC-13 | `docker compose up --build` | Aplikasi jalan di `http://localhost:3000` tanpa error. |

## 18. Garis Besar Video 10–15 Menit

Total rencana: 13 menit (mengikuti panduan §3).

- 0:00–1:00 Pembukaan: nama, NIM 2371020125, kelas (isi), masalah SIM/STNK mati. Nama aplikasi: DocReminder, Pengingat Masa Berlaku Dokumen.
- 1:00–5:30 Kode & GitHub: struktur repo, `Dokumen` + 5 subclass + factory, `hitungSisaHari()`, `tentukanStatus()`, `hitungTanggalHabis()`, riwayat 7+ commit.
- 5:30–9:00 Arsitektur & error: alur request–response API, demo 400 (input kosong / Paspor 7 tahun), 404 (id 999), 500 (matikan PostgreSQL).
- 9:00–12:30 Docker: isi Dockerfile, `docker compose up --build`, aplikasi berjalan di container, CRUD lewat API dan web.
- 12:30–13:00 Penutup + tautan repo dan Drive di README.

Video diunggah ke Google Drive pribadi, akses "Siapa saja yang memiliki link — Viewer", min 720p.

## 19. README / Dokumen Pengumpulan (kerangka)

- Identitas: Aldino Julianto, NIM 2371020125, Kelas: [isi kelas Aldino].
- Nama aplikasi: DocReminder — Pengingat Masa Berlaku Dokumen.
- Tautan repo GitHub: https://github.com/[username]/doc-reminder — [isi setelah repo dibuat].
- Tautan video Google Drive (akses "Siapa saja yang memiliki link"): [isi setelah diunggah].
- Cara menjalankan: `docker compose up --build`, lalu buka `http://localhost:3000` dan `http://localhost:3000/api/dokumen`.
- Pengembangan lanjutan (bukan janji fitur): pajak STNK tahunan, pengingat email, upload foto dokumen, login multi-user.

## 20. Risiko dan Mitigasi

| Risiko | Mitigasi |
|---|---|
| Tanggal habis manual salah hitung | Validasi server lewat subclass, kembalikan 400 kalau tidak cocok. |
| Status tidak update | Status dihitung, bukan disimpan. Tidak perlu job berkala. |
| Data hilang saat `down -v` | Pakai volume `pgdata`, jangan jalankan `down -v` kecuali sengaja reset. Seeder bisa dijalankan ulang. |
| Dosen tanya kenapa SIM dan STNK sama | Jawab jujur di video: pembeda hitung yang nyata adalah KTP dan Paspor. SIM/STNK tetap subclass terpisah karena jenisnya beda. |
| Nama DocReminder terlalu umum | Selalu pakai subtitle bahasa Indonesia: Pengingat Masa Berlaku KTP, SIM, STNK, dan Paspor. |

## 21. Acuan

- Panduan Tugas & Rubrik Proyek Pemrograman, API, dan Docker (PDF, 27 Nov 2026).
- Starter Pack FINAL DocReminder (`DocReminder_Starter_Pack.md`) — ringkasan eksekusi dari PRD ini.
- Diskusi 27–28 Nov 2026: ide DokumenKu vs GaransiKu vs KaloriKu vs Kalkulator Zakat, keputusan Next.js + PostgreSQL, fleksibel, hybrid, dan Level 1.

---

## 22. Alur Lengkap End-to-End (tambahan 28 Nov 2026 — atas permintaan Aldino "mau yang lengkap")

Alur ini merangkai semua potongan yang tersebar di §7, §10, §11, §12, §14, dan §17 menjadi satu urutan bernomor, dari setup sampai demo error. Ikuti urutan ini saat pembangunan dan saat rekam video.

### 22.1 Setup — Docker, migrasi, dan seeder (sekali di awal)

1. Jalankan `docker compose up --build`. Docker build image app dari Dockerfile, lalu jalankan container `app` dan `db`.
2. Tunggu healthcheck `db` jadi healthy (`pg_isready`). Container `app` baru jalan setelah `db` healthy, karena `depends_on` dengan `condition: service_healthy`.
3. Di dalam container `app`, jalankan migrasi Prisma: `npx prisma migrate deploy`. Ini membuat tabel `jenis_dokumen` dan `dokumen` di PostgreSQL.
4. Jalankan seeder: `npx prisma db seed` (atau script seed di `package.json`). Seeder mengisi 4 jenis bawaan (KTP, SIM, STNK, PASPOR) dan 5 dokumen fiktif dari §16.
5. Buka `http://localhost:3000`. Kalau setup benar, dashboard tampil dengan 5 kartu statistik dan tabel 5 baris. Kalau ada error di langkah ini, jangan lanjut ke langkah berikutnya — perbaiki dulu Docker dan migrasi.

### 22.2 Buka aplikasi — tanpa login

6. Pengguna buka `http://localhost:3000` tanpa login, tanpa registrasi. Tidak ada halaman login.
7. Frontend memanggil `GET /api/dokumen/ringkasan` untuk 5 kartu statistik, dan `GET /api/dokumen` untuk tabel.
8. Backend: Route Handler → Prisma `findMany` → tiap baris diubah jadi instance `Dokumen` lewat factory → `hitungSisaHari()` dan `tentukanStatus()` dihitung di class → respons JSON dengan `sisa_hari` dan `status` tiap item.
9. Dashboard menampilkan: Total 5, Aktif 2, Segera Habis 1, Kedaluwarsa 1, Seumur Hidup 1 (per seed 28 Nov 2026).

### 22.3 Tambah jenis custom (opsional, harus sebelum tambah dokumen custom)

10. Pengguna klik + Jenis Baru. Form: nama (mis. "Sertifikat TOEFL"), masa berlaku tahun (mis. 2), atau centang seumur hidup.
11. Frontend kirim `POST /api/jenis-dokumen` dengan body JSON itu.
12. Backend: validasi nama unik dan masa berlaku positif → simpan ke tabel `jenis_dokumen` → respons 201 dengan jenis baru.
13. Kalau nama sudah ada, respons 400. Kalau masa berlaku 0 atau negatif, respons 400.
14. Jenis baru langsung muncul di dropdown jenis di form tambah dokumen. Dokumen custom TIDAK bisa dibuat sebelum jenisnya dibuat dulu.

### 22.4 Tambah dokumen — alur hybrid

15. Pengguna klik + Tambah Dokumen. Form: dropdown jenis, nama dokumen, nomor dokumen, tanggal terbit, masa berlaku tahun.
16. Setelah jenis dan tanggal terbit diisi, form menampilkan preview tanggal habis. Preview dihitung lewat `hitungTanggalHabis()` — untuk SIM/STNK tanggal terbit + 5 tahun, untuk Paspor + 5 atau 10 tahun, untuk KTP tampil "Seumur Hidup", untuk custom + masa berlaku jenis itu.
17. Pengguna punya dua pilihan:
    a. Pakai preview apa adanya (jalur otomatis, direkomendasikan untuk demo OOP hitung).
    b. Centang "Saya tahu tanggal habisnya" dan edit tanggal habis secara manual (jalur hybrid, untuk dokumen yang tanggal habis di fisiknya beda dari hitungan).
18. Pengguna klik Simpan. Frontend kirim `POST /api/dokumen` dengan `jenis`, `nama_dokumen`, `nomor_dokumen`, `tanggal_terbit`, `masa_berlaku_tahun`, dan `tanggal_habis` hanya kalau jalur manual.
19. Backend: validasi input kosong dan tipe data → kalau tidak valid, 400. Pilih subclass lewat factory `createDokumen()` → panggil `hitungTanggalHabis()` untuk jalur otomatis, atau `validasiTanggalHabis()` untuk jalur manual → kalau tanggal manual tidak cocok aturan subclass (mis. SIM 3 tahun, Paspor 7 tahun, KTP diisi tanggal), 400 → simpan ke PostgreSQL lewat Prisma → respons 201 dengan `tanggal_habis`, `sisa_hari`, dan `status` yang sudah dihitung.
20. Frontend kembali ke dashboard. Tabel bertambah satu baris, kartu statistik bertambah sesuai status baru.

### 22.5 Lihat pengingat — filter, search, sorting, ringkasan

21. Pengguna lihat kartu Segera Habis. Kalau angkanya lebih dari 0, ada dokumen yang harus segera diurus.
22. Pengguna klik filter status Segera Habis, atau buka `GET /api/dokumen?status=segera-habis`. Backend mengembalikan hanya H-30 dan H-7, diurutkan dari `sisa_hari` terkecil (paling mendesak di atas).
23. Pengguna bisa tambah filter jenis (mis. hanya SIM), atau search nama/nomor (mis. "SIM" atau "SIM-2021-0001"). Query digabung: `?search=SIM&status=segera-habis&jenis=SIM`.
24. Pengguna bisa buka `GET /api/dokumen/ringkasan` untuk lihat jumlah per status yang dihitung pakai `Map<string, number>`.
25. Kalau dokumen banyak, pengguna pakai pagination `?page=2&limit=10`. Respons berisi data plus meta total dan halaman. Pagination DIKUNCI sebagai bagian Level 1 pada 28 Nov 2026, 16:54 WIB ("gas saja bang" dari Aldino, karena membuat lebih kuat dan memuat semua ketentuan tugas).

### 22.6 Ubah dokumen

26. Pengguna klik Ubah di satu baris. Form terisi data lama.
27. Pengguna ubah tanggal terbit, masa berlaku, atau tanggal habis manual, lalu Simpan.
28. Frontend kirim `PUT /api/dokumen/{id}`.
29. Backend: cari dokumen, kalau tidak ada 404 → pilih subclass lewat factory → hitung ulang `tanggal_habis` dan validasi ulang lewat subclass → kalau tidak cocok, 400 → simpan perubahan → respons 200 dengan `sisa_hari` dan `status` baru.
30. Dashboard menampilkan status baru. Contoh: SIM yang tadinya Segera Habis bisa jadi Aktif kalau tanggal terbit diubah jadi lebih baru.

### 22.7 Hapus dokumen

31. Pengguna klik Hapus di satu baris, konfirmasi hapus.
32. Frontend kirim `DELETE /api/dokumen/{id}`.
33. Backend: cari dokumen, kalau tidak ada 404 → hapus lewat Prisma → respons 200.
34. Frontend hapus baris dari tabel dan update kartu statistik. Kalau pengguna GET id yang sama setelah dihapus, respons 404.

### 22.8 Demo error — alur pengujian di video

35. Demo 400: POST tanpa `nama_dokumen`, atau POST Paspor 7 tahun, atau POST SIM dengan tanggal habis manual 3 tahun. Harapan: 400 dengan JSON `{ success: false, error: { code: "VALIDATION_ERROR", message: ... } }`.
36. Demo 404: GET, PUT, atau DELETE `/api/dokumen/999`. Harapan: 404.
37. Demo 500: matikan container PostgreSQL dengan `docker compose stop db`, lalu GET `/api/dokumen`. Harapan: 500, ditangkap try-catch, aplikasi tidak crash, respons JSON error. Setelah demo, nyalakan lagi dengan `docker compose start db` supaya aplikasi bisa dipakai lagi. Langkah nyalakan lagi ini penting dan sering lupa.
38. Setelah semua demo error selesai, jalankan lagi `docker compose up --build` dan buka `http://localhost:3000` untuk memastikan aplikasi jalan normal tanpa error sebelum rekam video.

### 22.9 Catatan kejujuran tentang alur ini

Alur §22.1–§22.8 di atas adalah alur lengkap yang Aldino minta 28 Nov 2026. Level 1 DIKUNCI Aldino 28 Nov 2026, 16:54 WIB ("gas saja bang" — karena membuat lebih kuat dan memuat semua ketentuan tugas): jenis custom, tanggal habis hybrid, sorting, ringkasan Map, search/filter, dan pagination semuanya masuk Level 1. Yang masih belum dikunci hanya animasi (PRD §23).

---

## 23. Animasi — GSAP, Motion, Lenis (tambahan 28 Nov 2026 — atas pertanyaan Aldino)

Aldino bertanya: apakah bisa tambahkan GSAP (gsap.com), Motion (motion.dev), dan Lenis (lenis.dev) ke DocReminder?

### 23.1 Jawaban singkat

Ya, bisa. Ketiganya bisa dipakai di Next.js. Tapi untuk DocReminder yang dashboard satu halaman ini, pilih salah satu saja antara GSAP atau Motion, lalu tambah Lenis kalau mau. Jangan pakai ketiganya sekaligus.

### 23.2 Apa itu ketiganya

- GSAP + ScrollTrigger (gsap.com): library animasi JavaScript yang kuat untuk animasi scroll dan animasi per kata, per huruf, dan timeline yang kompleks. Cocok untuk landing page panjang yang banyak scroll.
- Motion (motion.dev, dulu Framer Motion): library animasi untuk React. Deklaratif, mudah dipakai di Next.js dengan component `<motion.div>`. Cocok untuk animasi masuk card, hover, dan transisi halaman.
- Lenis (lenis.dev): library smooth scroll. Membuat scroll terasa halus, bukan loncat-loncat. Bukan library animasi masuk, tapi pelengkap scroll.

Prompt yang Aldino tempel:
1. "Pakai GSAP + ScrollTrigger, judul muncul per kata saat discroll"
2. "Pakai Motion untuk animasi masuk card dan hover"
3. "Pasang Lenis untuk smooth scroll"

Ketiga prompt itu benar secara teknis, tapi tidak semuanya cocok untuk DocReminder.

### 23.3 Penilaian untuk DocReminder

| Library | Cocok untuk DocReminder? | Alasan |
|---|---|---|
| Motion | Ya, paling cocok | Dashboard DocReminder itu React + Next.js. Animasi masuk 5 kartu statistik dan animasi hover di tabel dan tombol itu langsung terasa. Sintaks deklaratif, gampang dijelaskan di video, dan tidak berat. |
| GSAP + ScrollTrigger | Kurang cocok untuk proyek ini | DocReminder itu dashboard satu halaman, bukan landing page panjang. Judul muncul per kata saat discroll itu tidak relevan, karena pengguna tidak scroll jauh. GSAP lebih berat dan imperatif, lebih susah dijelaskan di video 13 menit yang fokusnya OOP dan API. |
| Lenis | Opsional, boleh tambah | Smooth scroll itu enak, tapi dashboard DocReminder halamannya pendek, scroll-nya sedikit. Efeknya hampir tidak terasa. Kalau mau tambah, boleh, tapi bukan prioritas. |

### 23.4 Rekomendasi — DIKUNCI 28 Nov 2026, 17:00 WIB

Pilih **Motion saja, plus Lenis opsional**, skip GSAP untuk proyek kecil ini. Keputusan ini dikunci Aldino 28 Nov 2026 ("gas bang kalau memang begitu") setelah penilaian daftar animasi Aldino: prompt 2 (Motion untuk animasi masuk card dan hover) paling cocok, prompt 3 (Lenis untuk smooth scroll) boleh ditambah, prompt 1 (GSAP + ScrollTrigger judul per kata saat discroll) dilewati.

Alasannya:
- Motion itu React-native, pas dengan Next.js App Router.
- Animasi card masuk dan hover itu yang paling terlihat di dashboard, dan bisa didemokan dalam 30 detik di video tanpa mengganggu alur utama.
- GSAP akan menambah beban belajar dan risiko build error, tanpa menambah nilai rubrik. Rubrik tidak menilai animasi. Rubrik menilai Logika/OOP 25%, API/Error 25%, Docker/GitHub 20%, Video 30%. Animasi hanya membantu Video terlihat lebih rapi, tidak menambah skor Logika atau API.
- Lenis boleh ditambah kalau mau, tapi jangan jadi prioritas. Pasang setelah core selesai.

### 23.5 Kalau dipakai, bagaimana implementasinya

- Install: `npm install motion` (untuk Motion) dan `npm install lenis` (untuk Lenis, opsional).
- File: `src/components/AnimatedCard.tsx` untuk kartu statistik, dan `src/app/layout.tsx` untuk pasang Lenis di root.
- Animasi yang dipakai (jangan berlebihan):
  - Kartu statistik: masuk dari bawah dengan fade, stagger 0.05 detik per kartu, pakai Motion.
  - Baris tabel: fade in saat data dimuat, pakai Motion.
  - Tombol + Tambah Dokumen dan baris tabel: hover scale 1.02, pakai Motion.
  - Judul DocReminder: fade in sederhana, bukan per kata dengan ScrollTrigger, karena tidak ada scroll panjang.
- Jangan pakai animasi untuk menutupi loading yang lambat. Animasi hanya polish, bukan pengganti performa.
- Pastikan `npm run build` dan `docker compose up --build` tetap jalan tanpa error setelah tambah library ini. Uji build sebelum rekam video.

### 23.6 Kapan dikerjakan

Animasi dikerjakan TERAKHIR, setelah commit 1–8 selesai dan Docker sudah terbukti jalan. Jangan kerjakan animasi sebelum CRUD, API, dan Docker selesai.

Rencana commit baru:
9. `feat: animasi Motion untuk kartu dan hover (polish UI)`

### 23.7 Keputusan — sudah dikunci

- Pakai Motion saja, plus Lenis opsional. GSAP dilewati.
- Animasi adalah polish, bukan fitur inti.

---

**Akhir PRD — DocReminder dikunci 28 Nov 2026. Animasi dikunci 28 Nov 2026, 17:00 WIB: Motion saja, plus Lenis opsional, GSAP dilewati. Perubahan setelah ini hanya atas keputusan Aldino.**
