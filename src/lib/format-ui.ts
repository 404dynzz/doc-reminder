import { createDokumen, type StatusDokumen } from "./dokumen";

export interface JenisDokumenItem {
  id: number;
  nama: string;
  masa_berlaku_tahun: number | null;
  is_seumur_hidup: boolean;
  is_bawaan: boolean;
}

export interface DokumenItem {
  id: number;
  jenis_id: number;
  jenis: string;
  jenis_nama: string;
  nama_dokumen: string;
  nomor_dokumen: string;
  tanggal_terbit: string | null;
  tanggal_habis: string | null;
  masa_berlaku_tahun: number | null;
  sisa_hari: number | null;
  status: StatusDokumen;
}

export interface RingkasanData {
  total: number;
  aktif: number;
  segera_habis: number;
  kedaluwarsa: number;
  seumur_hidup: number;
}

export interface PaginationMetaData {
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

const BULAN_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
] as const;

// Format tanggal ISO (YYYY-MM-DD) jadi tampilan Indonesia, misal "10 Des 2026"
export function formatTanggalIndonesia(isoDate: string | null): string {
  if (!isoDate) {
    return "-";
  }
  const bagian = isoDate.slice(0, 10).split("-");
  if (bagian.length !== 3) {
    return isoDate;
  }
  const tahun = Number(bagian[0]);
  const bulan = Number(bagian[1]);
  const hari = Number(bagian[2]);
  if (
    !Number.isInteger(tahun) ||
    !Number.isInteger(bulan) ||
    !Number.isInteger(hari) ||
    bulan < 1 ||
    bulan > 12
  ) {
    return isoDate;
  }
  return `${hari} ${BULAN_ID[bulan - 1]} ${tahun}`;
}

// Format sisa hari untuk tabel/kartu; kalau seumur hidup (null) tampilkan "-"
export function formatSisaHariLabel(sisaHari: number | null): string {
  if (sisaHari === null) {
    return "-";
  }
  return `${sisaHari} HARI`;
}

// Hitung preview tanggal habis secara live di form pakai factory OOP yang sama dengan backend
export function hitungPreviewTanggalHabis(
  jenisKode: string,
  tanggalTerbitStr: string,
  masaBerlakuTahun: number | null,
  isSeumurHidup: boolean
): string | null {
  if (isSeumurHidup || jenisKode.trim().toUpperCase() === "KTP") {
    return "SEUMUR HIDUP";
  }
  if (!tanggalTerbitStr.trim()) {
    return null;
  }

  const parsed = new Date(`${tanggalTerbitStr.trim()}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  try {
    const instance = createDokumen(
      jenisKode,
      parsed,
      masaBerlakuTahun
    );
    const habis = instance.hitungTanggalHabis();
    if (!habis) {
      return "SEUMUR HIDUP";
    }
    return formatTanggalIndonesia(habis.toISOString().slice(0, 10));
  } catch {
    return null;
  }
}
