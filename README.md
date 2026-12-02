# DocReminder

Aplikasi pencatat dan pengingat masa berlaku KTP, SIM, STNK, Paspor, serta jenis dokumen tambahan lainnya.

- Nama: Aldino Julianto
- NIM: 2371020125
- Kelas: Semester 7, Kelas D

## Tentang proyek

DocReminder dipakai untuk mencatat dokumen penting dan memantau masa berlakunya dalam satu daftar tanpa login. Tanggal habis, sisa hari, dan status dihitung otomatis oleh subclass OOP dari aturan tiap jenis dokumen, jadi dokumen yang hampir habis atau sudah kedaluwarsa langsung kelihatan.

Status dokumen dibagi menjadi Aktif, Segera Habis (H-30 dan H-7), Kedaluwarsa, dan Seumur Hidup (khusus KTP atau dokumen custom seumur hidup). Semua data contoh yang dipakai di proyek ini bersifat fiktif.

## Teknologi yang dipakai

Next.js (App Router, TypeScript), Tailwind CSS, Prisma ORM, PostgreSQL 16, dan Docker.

## Menjalankan dengan Docker

```bash
docker compose up --build
```

Untuk mengisi 4 jenis bawaan dan 5 dokumen contoh fiktif pertama kali di dalam container:

```bash
docker compose exec app npx prisma db seed
```

Setelah container berjalan, buka `http://localhost:3000` untuk dashboard utama dan `http://localhost:3000/api/dokumen` untuk melihat respons JSON dari API.

Jika ingin menghentikan container tanpa menghapus isi database (`pgdata`), gunakan `docker compose down` atau `docker compose stop`.

## Menjalankan secara lokal (tanpa container app)

```bash
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Setelah server jalan, buka `http://localhost:3000`.

## Tautan

- Repo GitHub: https://github.com/404dynzz/doc-reminder
- Video demo (Google Drive): https://drive.google.com/drive/folders/10RbEgiD832iTKriFg87EL9DDBtCxKpim

## Di luar cakupan saat ini

Hal-hal berikut belum masuk di versi ini dan dicatat sebagai pengembangan lanjutan: pelacakan pajak STNK tahunan, pengingat via email, unggah foto dokumen, serta sistem multi-user dengan login.
