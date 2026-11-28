# DocReminder

Pengingat Masa Berlaku KTP, SIM, STNK, dan Paspor.

**Nama:** Aldino Julianto
**NIM:** 2371020125
**Kelas:** _(isi kelas)_

## Deskripsi

DocReminder adalah aplikasi web untuk mencatat dan memantau masa berlaku dokumen penting. Sistem menghitung sisa hari dan status tiap dokumen secara otomatis, sehingga pengguna tahu mana yang segera habis sebelum terlambat.

Fitur utama:
- CRUD dokumen dengan 4 jenis bawaan (KTP, SIM, STNK, Paspor) + jenis custom
- Hitung tanggal habis otomatis lewat OOP (subclass per jenis dokumen)
- Status otomatis: Aktif, Segera Habis, Kedaluwarsa, Seumur Hidup
- Filter, search, sorting, dan pagination
- Tanpa login — aplikasi lokal untuk satu pengguna

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS
- Prisma + PostgreSQL 16
- Docker (app + db)

## Cara Jalan Lokal (Development)

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

## Cara Jalan Docker

```bash
docker compose up --build
```

Buka [http://localhost:3000](http://localhost:3000) dan [http://localhost:3000/api/dokumen](http://localhost:3000/api/dokumen).

## Link

- **Repo GitHub:** _(isi setelah repo dibuat)_
- **Video Google Drive:** _(isi setelah diunggah)_

## Pengembangan Lanjutan

- Pajak STNK tahunan
- Pengingat email
- Upload foto dokumen
- Login multi-user
