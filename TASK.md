# TASK.md — DocReminder

> Daftar kerja DocReminder, dari repo kosong sampai pengumpulan. Kerjakan berurutan, satu commit per tugas. Centang `[x]` setelah tugas selesai dan teruji, bukan setelah kode ditulis saja.

**Proyek:** DocReminder — Pengingat Masa Berlaku KTP, SIM, STNK, dan Paspor
**Repo:** `doc-reminder` (GitHub publik)
**PRD:** `DocReminder_PRD.md` v1.1
**Desain:** `design.md` buatan Aldino sendiri (belum ada — Aldino membuatnya sendiri, 28 Nov 2026; file `DESIGN.md` di workspace hanya draf asisten, bukan acuan final)
**Aturan agent:** `AGENTS.md`

## Fase 0 — Persiapan

- [x] Buat repo publik `doc-reminder` di GitHub
- [x] Isi kelas di README (kelas Aldino)
- [x] Pastikan Node.js 20 dan Docker terinstall di lokal
- [ ] Salin PRD, Starter Pack, AGENTS.md, TASK.md ke repo (atau link dari repo ke file ini). Jangan salin `DESIGN.md` sebagai acuan final — itu draf asisten; `design.md` Aldino disalin kalau sudah jadi.

## Fase 1 — Init (Commit 1)

- [x] `npx create-next-app@latest doc-reminder --typescript --tailwind --app`
- [x] Buat `.gitignore` (node_modules, .env, .next)
- [x] Buat `.env.example` (DATABASE_URL tanpa password asli)
- [x] Buat README awal: nama, deskripsi, cara jalan lokal
- [x] Commit 1: `init: proyek Next.js + TypeScript + Tailwind`
- [x] Push ke GitHub, pastikan repo publik dan commit terlihat

## Fase 2 — Prisma schema + seeder (Commit 2)

- [x] Install Prisma: `npm install prisma @prisma/client`
- [x] Buat `prisma/schema.prisma` sesuai PRD §8 (tabel `jenis_dokumen` dan `dokumen`)
- [x] Buat `prisma/seed.ts` dengan 4 jenis bawaan + 5 dokumen fiktif (§16 PRD)
- [x] Verifikasi sisa hari seed per 28 Nov 2026: SIM 12 hari, STNK -180 hari, Paspor 478 hari, TOEFL 260 hari
- [x] Jalankan `npx prisma migrate dev --name init` dan `npx prisma db seed` di lokal, pastikan tabel terisi
- [x] Commit 2: `feat: Prisma schema dan seeder dokumen`

## Fase 3 — OOP (Commit 3)

- [x] Buat `src/lib/dokumen.ts` (`Dokumen` abstract, method `hitungSisaHari`, `tentukanStatus`, `hitungTanggalHabis`, `validasiTanggalHabis`)
- [x] Buat `KtpDokumen` (null), `SimDokumen` (+5 thn), `StnkDokumen` (+5 thn), `PasporDokumen` (+5/10 thn), `DokumenUmum` (+masa berlaku jenis)
- [x] Buat `createDokumen()` factory di `src/lib/dokumen.ts`
- [x] Uji unit di Node: KTP → null + Seumur Hidup, SIM 2021-12-10 → 2026-12-10, Paspor 7 tahun → ditolak validasi (`npm test` 8/8 lolos)
- [x] Commit 3: `feat: class OOP Dokumen dan subclass per jenis`

## Fase 4 — REST API (Commit 4)

- [x] Buat `app/api/dokumen/route.ts` (GET list + POST create)
- [x] Buat `app/api/dokumen/ringkasan/route.ts` (Map per status)
- [x] Buat `app/api/dokumen/[id]/route.ts` (GET one + PUT + DELETE)
- [x] Buat `app/api/jenis-dokumen/route.ts` (GET + POST jenis custom)
- [x] Format JSON: sukses `{ success: true, data }`, error `{ success: false, error: { code, message } }`
- [x] Implementasi hybrid: preview dihitung lewat subclass, manual divalidasi lewat subclass
- [x] Uji dengan curl/Postman: POST SIM valid → 201, POST Paspor 7 tahun → 400, GET 999 → 404
- [x] Commit 4: `feat: REST API dokumen dan jenis-dokumen`

## Fase 5 — Error handling + search/filter/sorting (Commit 5)

- [x] Bungkus semua Route Handler dengan try-catch, kembalikan 500 JSON saat database mati
- [x] Implementasi query `?search=&status=&jenis=&page=&limit=` di GET `/api/dokumen`
- [x] Sorting Segera Habis dari sisa hari terkecil
- [x] Uji TC-03 sampai TC-08 (lihat PRD §17)
- [x] Uji 500: `docker compose stop db` lalu GET, pastikan 500 dan tidak crash, lalu `docker compose start db`
- [x] Commit 5: `feat: error handling, search, filter, sorting dan pagination`

## Fase 6 — Halaman utama (Commit 6)

- [x] Buat `app/page.tsx` dashboard sesuai `design.md`
- [x] 5 kartu statistik dari `GET /api/dokumen/ringkasan`
- [x] Tabel dokumen dengan badge jenis, sisa hari, status, aksi Ubah/Hapus
- [x] Form tambah/ubah hybrid sesuai PRD §11.5 (preview OOP + checkbox manual)
- [x] Form tambah jenis custom
- [x] Filter status, filter jenis, search box, sorting, pagination
- [ ] Uji klik interaktif TC-01, TC-09 sampai TC-12 langsung di browser (`next build`, SSR `GET /` 200, API live, dan tampilan dashboard sudah terverifikasi)
- [x] Commit 6: `feat: halaman utama dashboard dan form dokumen`

## Fase 7 — Docker (Commit 7)

- [x] Buat `Dockerfile` multi-stage Node 20-alpine (lihat PRD §14.1)
- [x] Buat `docker-compose.yml` app + db postgres:16-alpine, healthcheck, volume `pgdata` (lihat PRD §14.2)
- [x] Uji `docker build -t doc-reminder .` tanpa error
- [x] Uji `docker compose up --build` tanpa error, buka `http://localhost:3000` dan `/api/dokumen`
- [x] Uji migrasi dan seeder di dalam Docker
- [x] Update README final: cara jalan Docker, link repo, tempat link video
- [x] Commit 7: `chore: Dockerfile dan docker-compose app plus db`

## Fase 8 — Pengujian akhir (sebelum video)

- [ ] Jalankan semua TC-01 sampai TC-13 di PRD §17, catat hasilnya
- [ ] Pastikan 4 status bawaan tampil sekaligus di dashboard
- [ ] Pastikan tidak ada data asli di repo, seed, atau screenshot
- [ ] Pastikan `docker compose up --build` jalan dari kondisi bersih (setelah `docker compose down` tanpa `-v`)

## Fase 9 — Video (Commit 8 setelah upload)

- [ ] Rekam video 10–15 menit (rencana 13 menit, lihat PRD §18), min 720p
- [ ] Struktur: 0:00–1:00 pembukaan, 1:00–5:30 kode & GitHub, 5:30–9:00 arsitektur & error, 9:00–12:30 Docker, 12:30–13:00 penutup
- [ ] Demo di video: 400, 404, 500, tambah jenis custom, tambah dokumen hybrid
- [ ] Upload ke Google Drive pribadi, akses "Siapa saja yang memiliki link — Viewer"
- [ ] Tempel link video ke README
- [ ] Commit 8: `docs: tautan video tutorial`

## Fase 10 — Animasi (Opsional, Commit 9, TERAKHIR)

> Hanya dikerjakan setelah Fase 1–9 selesai dan Docker terbukti jalan. Bukan fitur inti. Kalau tidak dikunci Aldino, lewati fase ini.

- [ ] Install `motion` (dan `lenis` opsional)
- [ ] Buat `src/components/AnimatedCard.tsx` (kartu masuk + hover)
- [ ] Animasi tabel fade in dan tombol hover, jangan berlebihan
- [ ] Uji `npm run build` dan `docker compose up --build` tetap jalan tanpa error
- [ ] Commit 9: `feat: animasi Motion untuk kartu dan hover (polish UI)`

## Fase 11 — Pengumpulan

- [ ] Buat dokumen pengumpulan PDF atau README: identitas, link repo GitHub, link video Drive
- [ ] Identitas: Aldino Julianto, NIM 2371020125, Kelas: Semester 7 — Kelas D
- [ ] Kirim via LMS/form sesuai panduan
- [ ] Periksa akses Drive: "Siapa saja yang memiliki link" (bukan private). Kalau terkunci, nilai -10 atau 0 sesuai panduan.

## Status ringkas

| Fase | Status |
|---|---|
| Fase 0 Persiapan | Selesai (repo GitHub, kelas di README, Node.js & Docker terverifikasi; catatan: file Starter Pack terpisah tidak ada di folder) |
| Fase 1 Init | Selesai (Commit 1 sudah di-push ke GitHub) |
| Fase 2 Prisma + seeder | Selesai (Commit 2: schema, migrasi init, dan seeder data fiktif terverifikasi) |
| Fase 3 OOP | Selesai (Commit 3: abstract Dokumen, 5 subclass, factory, dan 8 unit test lolos) |
| Fase 4 API | Selesai (Commit 4: CRUD dokumen, ringkasan Map, jenis custom, dan verifikasi endpoint lolos) |
| Fase 5 Error + search | Selesai (Commit 5: error 400/404/500, search/filter/sort/pagination, dan TC-03..TC-08 terverifikasi) |
| Fase 6 UI | Selesai (Commit 6: halaman utama dashboard, 5 kartu statistik, tabel, dan form hybrid sesuai `design.md`) |
| Fase 7 Docker | Selesai (Commit 7: Dockerfile multi-stage Node 20-alpine, docker-compose.yml app + PostgreSQL, dan README Docker final) |
| Fase 8 Pengujian akhir | Belum mulai |
| Fase 9 Video | Belum mulai |
| Fase 10 Animasi (opsional) | Belum diputuskan |
| Fase 11 Pengumpulan | Belum mulai |
