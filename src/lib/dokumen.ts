export type StatusDokumen =
  | "Seumur Hidup"
  | "Kedaluwarsa"
  | "Segera Habis"
  | "Aktif";

export type JenisDokumenKode =
  | "KTP"
  | "SIM"
  | "STNK"
  | "PASPOR"
  | "CUSTOM";

const MS_PER_HARI = 86_400_000;

// Paksa ke jam 00:00 UTC biar hitungan selisih hari tidak meleset karena beda timezone
function normalisasiTanggalUtc(tanggal: Date): Date {
  if (Number.isNaN(tanggal.getTime())) {
    throw new Error("Format tanggal tidak valid");
  }
  return new Date(
    Date.UTC(tanggal.getUTCFullYear(), tanggal.getUTCMonth(), tanggal.getUTCDate())
  );
}

// Tambah tahun dalam UTC; kalau 29 Feb jatuh di tahun bukan kabisat, mundurkan ke 28 Feb
function tambahTahunUtc(tanggal: Date, tahun: number): Date {
  const dasar = normalisasiTanggalUtc(tanggal);
  const targetTahun = dasar.getUTCFullYear() + tahun;
  const bulan = dasar.getUTCMonth();
  const hari = dasar.getUTCDate();
  const hasil = new Date(Date.UTC(targetTahun, bulan, hari));
  if (hasil.getUTCMonth() !== bulan) {
    return new Date(Date.UTC(targetTahun, bulan + 1, 0));
  }
  return hasil;
}

function samaTanggalUtc(a: Date, b: Date): boolean {
  return (
    normalisasiTanggalUtc(a).getTime() === normalisasiTanggalUtc(b).getTime()
  );
}

// Class induk abstrak untuk semua jenis dokumen beserta aturan masa berlakunya
export abstract class Dokumen {
  protected tanggalHabis: Date | null = null;
  protected readonly tanggalTerbit: Date | null;
  protected readonly masaBerlakuTahun: number | null;

  constructor(
    tanggalTerbit: Date | null = null,
    masaBerlakuTahun: number | null = null
  ) {
    this.tanggalTerbit = tanggalTerbit
      ? normalisasiTanggalUtc(tanggalTerbit)
      : null;
    this.masaBerlakuTahun = masaBerlakuTahun;
  }

  // Isi tanggal habis dari input manual (setelah divalidasi) atau hitung otomatis lewat subclass
  protected inisialisasiTanggalHabis(tanggalHabisManual?: Date | null): void {
    if (tanggalHabisManual !== undefined) {
      const kandidat = tanggalHabisManual
        ? normalisasiTanggalUtc(tanggalHabisManual)
        : null;
      if (!this.validasiTanggalHabis(kandidat)) {
        throw new Error(
          "Tanggal habis manual tidak sesuai aturan masa berlaku dokumen"
        );
      }
      this.tanggalHabis = kandidat;
      return;
    }

    this.tanggalHabis = this.hitungTanggalHabis();
  }

  protected hitungDenganTahun(tahun: number, labelJenis: string): Date {
    if (!this.tanggalTerbit) {
      throw new Error(`tanggal_terbit wajib diisi untuk dokumen ${labelJenis}`);
    }
    return tambahTahunUtc(this.tanggalTerbit, tahun);
  }

  protected validasiDenganTahun(
    tanggalHabis: Date | null,
    tahunYangDiizinkan: number[]
  ): boolean {
    if (!tanggalHabis || !this.tanggalTerbit) {
      return false;
    }
    return tahunYangDiizinkan.some((tahun) =>
      samaTanggalUtc(tanggalHabis, tambahTahunUtc(this.tanggalTerbit!, tahun))
    );
  }

  // Kembalikan salinan Date baru supaya properti protected tanggalHabis tidak bisa diubah dari luar
  getTanggalHabis(): Date | null {
    return this.tanggalHabis ? new Date(this.tanggalHabis.getTime()) : null;
  }

  // Setiap ubah tanggal habis manual wajib lolos validasi aturan subclass dulu
  setTanggalHabis(tanggalHabis: Date | null): void {
    const kandidat = tanggalHabis ? normalisasiTanggalUtc(tanggalHabis) : null;
    if (!this.validasiTanggalHabis(kandidat)) {
      throw new Error(
        "Tanggal habis tidak sesuai dengan aturan masa berlaku jenis dokumen"
      );
    }
    this.tanggalHabis = kandidat;
  }

  // Hitung selisih hari penuh dari hari ini ke tanggal habis (kalau minus berarti sudah lewat)
  hitungSisaHari(hariIni: Date = new Date()): number | null {
    if (!this.tanggalHabis) {
      return null;
    }
    const target = normalisasiTanggalUtc(this.tanggalHabis).getTime();
    const sekarang = normalisasiTanggalUtc(hariIni).getTime();
    return Math.round((target - sekarang) / MS_PER_HARI);
  }

  // Tentukan status pengingat dari sisa hari (maksimal H-30 masuk Segera Habis)
  tentukanStatus(hariIni: Date = new Date()): StatusDokumen {
    const sisaHari = this.hitungSisaHari(hariIni);
    if (sisaHari === null) {
      return "Seumur Hidup";
    }
    if (sisaHari < 0) {
      return "Kedaluwarsa";
    }
    if (sisaHari <= 30) {
      return "Segera Habis";
    }
    return "Aktif";
  }

  abstract hitungTanggalHabis(): Date | null;
  abstract validasiTanggalHabis(tanggalHabis: Date | null): boolean;
}

// KTP berlaku seumur hidup, jadi tanggal habisnya selalu null
export class KtpDokumen extends Dokumen {
  constructor(
    tanggalTerbit: Date | null = null,
    tanggalHabisManual?: Date | null
  ) {
    super(tanggalTerbit, null);
    this.inisialisasiTanggalHabis(tanggalHabisManual);
  }

  hitungTanggalHabis(): Date | null {
    return null;
  }

  validasiTanggalHabis(tanggalHabis: Date | null): boolean {
    return tanggalHabis === null;
  }
}

// SIM berlaku tetap 5 tahun dari tanggal terbit
export class SimDokumen extends Dokumen {
  private static readonly MASA_BERLAKU = 5;

  constructor(
    tanggalTerbit: Date | null,
    tanggalHabisManual?: Date | null
  ) {
    super(tanggalTerbit, SimDokumen.MASA_BERLAKU);
    this.inisialisasiTanggalHabis(tanggalHabisManual);
  }

  hitungTanggalHabis(): Date | null {
    return this.hitungDenganTahun(SimDokumen.MASA_BERLAKU, "SIM");
  }

  validasiTanggalHabis(tanggalHabis: Date | null): boolean {
    return this.validasiDenganTahun(tanggalHabis, [SimDokumen.MASA_BERLAKU]);
  }
}

// STNK periode plat 5 tahunan berlaku 5 tahun dari tanggal terbit
export class StnkDokumen extends Dokumen {
  private static readonly MASA_BERLAKU = 5;

  constructor(
    tanggalTerbit: Date | null,
    tanggalHabisManual?: Date | null
  ) {
    super(tanggalTerbit, StnkDokumen.MASA_BERLAKU);
    this.inisialisasiTanggalHabis(tanggalHabisManual);
  }

  hitungTanggalHabis(): Date | null {
    return this.hitungDenganTahun(StnkDokumen.MASA_BERLAKU, "STNK");
  }

  validasiTanggalHabis(tanggalHabis: Date | null): boolean {
    return this.validasiDenganTahun(tanggalHabis, [StnkDokumen.MASA_BERLAKU]);
  }
}

// Paspor punya dua pilihan masa berlaku: 5 tahun atau 10 tahun
export class PasporDokumen extends Dokumen {
  private static readonly PILIHAN_TAHUN = [5, 10];

  constructor(
    tanggalTerbit: Date | null,
    masaBerlakuTahun: number = 5,
    tanggalHabisManual?: Date | null
  ) {
    if (!PasporDokumen.PILIHAN_TAHUN.includes(masaBerlakuTahun)) {
      throw new Error("Masa berlaku Paspor harus 5 atau 10 tahun");
    }
    super(tanggalTerbit, masaBerlakuTahun);
    this.inisialisasiTanggalHabis(tanggalHabisManual);
  }

  hitungTanggalHabis(): Date | null {
    const tahun = this.masaBerlakuTahun ?? 5;
    if (!PasporDokumen.PILIHAN_TAHUN.includes(tahun)) {
      throw new Error("Masa berlaku Paspor harus 5 atau 10 tahun");
    }
    return this.hitungDenganTahun(tahun, "PASPOR");
  }

  validasiTanggalHabis(tanggalHabis: Date | null): boolean {
    return this.validasiDenganTahun(tanggalHabis, PasporDokumen.PILIHAN_TAHUN);
  }
}

// Jenis dokumen custom mengikuti jumlah tahun dari database (atau null kalau seumur hidup)
export class DokumenUmum extends Dokumen {
  constructor(
    tanggalTerbit: Date | null,
    masaBerlakuTahun: number | null = null,
    tanggalHabisManual?: Date | null
  ) {
    if (
      masaBerlakuTahun !== null &&
      (!Number.isInteger(masaBerlakuTahun) || masaBerlakuTahun <= 0)
    ) {
      throw new Error(
        "Masa berlaku dokumen custom harus bilangan bulat positif atau null untuk seumur hidup"
      );
    }
    super(tanggalTerbit, masaBerlakuTahun);
    this.inisialisasiTanggalHabis(tanggalHabisManual);
  }

  hitungTanggalHabis(): Date | null {
    if (this.masaBerlakuTahun === null) {
      return null;
    }
    return this.hitungDenganTahun(this.masaBerlakuTahun, "CUSTOM");
  }

  validasiTanggalHabis(tanggalHabis: Date | null): boolean {
    if (this.masaBerlakuTahun === null) {
      return tanggalHabis === null;
    }
    return this.validasiDenganTahun(tanggalHabis, [this.masaBerlakuTahun]);
  }
}

// Factory untuk membuat instance subclass Dokumen yang sesuai berdasarkan kode jenisnya
export function createDokumen(
  jenis: string,
  tanggalTerbit: Date | null = null,
  masaBerlakuTahun: number | null = null,
  tanggalHabisManual?: Date | null
): Dokumen {
  const kode = jenis.trim().toUpperCase();

  switch (kode) {
    case "KTP":
      return new KtpDokumen(tanggalTerbit, tanggalHabisManual);
    case "SIM":
      return new SimDokumen(tanggalTerbit, tanggalHabisManual);
    case "STNK":
      return new StnkDokumen(tanggalTerbit, tanggalHabisManual);
    case "PASPOR":
      return new PasporDokumen(
        tanggalTerbit,
        masaBerlakuTahun ?? 5,
        tanggalHabisManual
      );
    default:
      return new DokumenUmum(
        tanggalTerbit,
        masaBerlakuTahun,
        tanggalHabisManual
      );
  }
}
