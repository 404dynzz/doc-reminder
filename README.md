# DocReminder

Aplikasi pencatat dan pengingat masa berlaku KTP, SIM, STNK, Paspor, serta jenis dokumen tambahan lainnya.

- Nama: Aldino Julianto
- NIM: 2371020125
- Kelas: Semester 7, Kelas D

## Tentang proyek

DocReminder dibuat untuk mencatat dokumen penting dan memantau masa berlakunya dalam satu daftar tanpa perlu login. Tanggal habis, sisa hari, dan status dihitung otomatis dari aturan tiap jenis dokumen, jadi dokumen yang hampir habis atau sudah kedaluwarsa langsung kelihatan.

Status dokumen dibagi menjadi Aktif, Segera Habis (H-30 dan H-7), Kedaluwarsa, dan Seumur Hidup (khusus KTP atau dokumen custom seumur hidup). Semua data contoh yang dipakai di proyek ini bersifat fiktif.

## Teknologi yang dipakai

Next.js (App Router, TypeScript), Tailwind CSS, Prisma ORM, PostgreSQL 16, dan Docker.

## Menjalankan secara lokal

```bash
npm install
npm run dev
```

Setelah server jalan, buka `http://localhost:3000`.

## Menjalankan dengan Docker

```bash
docker compose up --build
```

Buka `http://localhost:3000` untuk halaman utama dan `http://localhost:3000/api/dokumen` untuk melihat respons API.

## Tautan

- Repo GitHub: https://github.com/404dynzz/doc-reminder
- Video demo (Google Drive): *(akan diisi setelah video diunggah)*

## Di luar cakupan saat ini

Hal-hal berikut belum masuk di versi ini dan dicatat sebagai pengembangan lanjutan: pelacakan pajak STNK tahunan, pengingat via email, unggah foto dokumen, serta sistem multi-user dengan login.
