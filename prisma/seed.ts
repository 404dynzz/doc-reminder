import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function parseUtcDate(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

async function main() {
  const jenisSeed = [
    {
      nama: "KTP",
      masaBerlakuTahun: null,
      isSeumurHidup: true,
      isBawaan: true,
    },
    {
      nama: "SIM",
      masaBerlakuTahun: 5,
      isSeumurHidup: false,
      isBawaan: true,
    },
    {
      nama: "STNK",
      masaBerlakuTahun: 5,
      isSeumurHidup: false,
      isBawaan: true,
    },
    {
      nama: "PASPOR",
      masaBerlakuTahun: 5,
      isSeumurHidup: false,
      isBawaan: true,
    },
    {
      nama: "Sertifikat TOEFL",
      masaBerlakuTahun: 2,
      isSeumurHidup: false,
      isBawaan: false,
    },
  ];

  const jenisMap = new Map<string, number>();

  for (const item of jenisSeed) {
    const saved = await prisma.jenisDokumen.upsert({
      where: { nama: item.nama },
      update: {
        masaBerlakuTahun: item.masaBerlakuTahun,
        isSeumurHidup: item.isSeumurHidup,
        isBawaan: item.isBawaan,
      },
      create: item,
    });
    jenisMap.set(saved.nama, saved.id);
  }

  const dokumenSeed = [
    {
      jenisNama: "KTP",
      jenis: "KTP",
      namaDokumen: "KTP Aldino (contoh)",
      nomorDokumen: "187xxxxxxxxxxx",
      tanggalTerbit: parseUtcDate("2020-01-15"),
      tanggalHabis: null,
    },
    {
      jenisNama: "SIM",
      jenis: "SIM",
      namaDokumen: "SIM A",
      nomorDokumen: "SIM-2021-0001",
      tanggalTerbit: parseUtcDate("2021-12-10"),
      tanggalHabis: parseUtcDate("2026-12-10"),
    },
    {
      jenisNama: "STNK",
      jenis: "STNK",
      namaDokumen: "STNK Motor Beat",
      nomorDokumen: "STNK-2019-0002",
      tanggalTerbit: parseUtcDate("2021-06-01"),
      tanggalHabis: parseUtcDate("2026-06-01"),
    },
    {
      jenisNama: "PASPOR",
      jenis: "PASPOR",
      namaDokumen: "Paspor Biasa",
      nomorDokumen: "P-0000001",
      tanggalTerbit: parseUtcDate("2023-03-20"),
      tanggalHabis: parseUtcDate("2028-03-20"),
    },
    {
      jenisNama: "Sertifikat TOEFL",
      jenis: "CUSTOM",
      namaDokumen: "Sertifikat TOEFL",
      nomorDokumen: "TOEFL-2024-001",
      tanggalTerbit: parseUtcDate("2025-08-15"),
      tanggalHabis: parseUtcDate("2027-08-15"),
    },
  ];

  for (const item of dokumenSeed) {
    const jenisId = jenisMap.get(item.jenisNama);
    if (!jenisId) {
      throw new Error(`Jenis dokumen tidak ditemukan: ${item.jenisNama}`);
    }

    const existing = await prisma.dokumen.findFirst({
      where: { nomorDokumen: item.nomorDokumen },
    });

    if (existing) {
      await prisma.dokumen.update({
        where: { id: existing.id },
        data: {
          jenisId,
          jenis: item.jenis,
          namaDokumen: item.namaDokumen,
          tanggalTerbit: item.tanggalTerbit,
          tanggalHabis: item.tanggalHabis,
        },
      });
    } else {
      await prisma.dokumen.create({
        data: {
          jenisId,
          jenis: item.jenis,
          namaDokumen: item.namaDokumen,
          nomorDokumen: item.nomorDokumen,
          tanggalTerbit: item.tanggalTerbit,
          tanggalHabis: item.tanggalHabis,
        },
      });
    }
  }

  const totalJenis = await prisma.jenisDokumen.count();
  const totalDokumen = await prisma.dokumen.count();
  console.log(
    `Seed selesai: ${totalJenis} jenis_dokumen, ${totalDokumen} dokumen`
  );
}

main()
  .catch((error) => {
    console.error("Seed gagal:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
