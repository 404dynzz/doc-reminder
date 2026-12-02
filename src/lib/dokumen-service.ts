import type {
  Dokumen as DokumenRow,
  JenisDokumen,
  Prisma,
} from "@prisma/client";
import { createDokumen, type StatusDokumen } from "./dokumen";
import { type PaginationMeta, ValidationError } from "./api-response";
import { prisma } from "./prisma";

export type DokumenWithJenis = DokumenRow & {
  jenisDokumen: JenisDokumen;
};

export interface DokumenResponseItem {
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

export interface RingkasanDokumen {
  total: number;
  aktif: number;
  segera_habis: number;
  kedaluwarsa: number;
  seumur_hidup: number;
}

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// Tolak ID yang bukan angka bulat positif (misal huruf, 0, atau minus) sebelum query ke Prisma
export function parsePositiveIntId(rawId: string): number {
  if (!/^\d+$/.test(rawId)) {
    throw new ValidationError("ID harus berupa bilangan bulat positif");
  }
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new ValidationError("ID tidak valid");
  }
  return id;
}

// Cek format YYYY-MM-DD dan pastikan tanggal kalender beneran ada (biar 30 Feb ketolak)
export function parseDateInput(value: unknown, fieldName: string): Date {
  if (typeof value !== "string" || !value.trim()) {
    throw new ValidationError(`${fieldName} harus berupa tanggal valid (YYYY-MM-DD)`);
  }

  const trimmed = value.trim();
  if (DATE_ONLY_REGEX.test(trimmed)) {
    const [year, month, day] = trimmed.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    if (
      parsed.getUTCFullYear() !== year ||
      parsed.getUTCMonth() !== month - 1 ||
      parsed.getUTCDate() !== day
    ) {
      throw new ValidationError(`${fieldName} bukan tanggal kalender yang valid`);
    }
    return parsed;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    throw new ValidationError(`${fieldName} bukan tanggal yang valid`);
  }
  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
  );
}

function formatDateIso(date: Date | null): string | null {
  return date ? date.toISOString().slice(0, 10) : null;
}

// Ubah baris data DB ke format JSON API sekaligus hitung ulang sisa hari & status via class OOP
export function formatDokumenItem(row: DokumenWithJenis): DokumenResponseItem {
  const dokumenOop = createDokumen(
    row.jenis,
    row.tanggalTerbit,
    row.jenisDokumen.isSeumurHidup ? null : row.jenisDokumen.masaBerlakuTahun,
    row.tanggalHabis
  );

  return {
    id: row.id,
    jenis_id: row.jenisId,
    jenis: row.jenis,
    jenis_nama: row.jenisDokumen.nama,
    nama_dokumen: row.namaDokumen,
    nomor_dokumen: row.nomorDokumen,
    tanggal_terbit: formatDateIso(row.tanggalTerbit),
    tanggal_habis: formatDateIso(dokumenOop.getTanggalHabis()),
    masa_berlaku_tahun: row.jenisDokumen.isSeumurHidup
      ? null
      : row.jenisDokumen.masaBerlakuTahun,
    sisa_hari: dokumenOop.hitungSisaHari(),
    status: dokumenOop.tentukanStatus(),
  };
}

// Hitung jumlah dokumen per status untuk 5 kartu ringkasan di dashboard
export function hitungRingkasanStatus(
  rows: DokumenWithJenis[]
): RingkasanDokumen {
  const counts = new Map<StatusDokumen, number>([
    ["Aktif", 0],
    ["Segera Habis", 0],
    ["Kedaluwarsa", 0],
    ["Seumur Hidup", 0],
  ]);

  for (const row of rows) {
    const dokumenOop = createDokumen(
      row.jenis,
      row.tanggalTerbit,
      row.jenisDokumen.isSeumurHidup ? null : row.jenisDokumen.masaBerlakuTahun,
      row.tanggalHabis
    );
    const status = dokumenOop.tentukanStatus();
    counts.set(status, (counts.get(status) ?? 0) + 1);
  }

  return {
    total: rows.length,
    aktif: counts.get("Aktif") ?? 0,
    segera_habis: counts.get("Segera Habis") ?? 0,
    kedaluwarsa: counts.get("Kedaluwarsa") ?? 0,
    seumur_hidup: counts.get("Seumur Hidup") ?? 0,
  };
}

export function formatJenisDokumen(row: JenisDokumen) {
  return {
    id: row.id,
    nama: row.nama,
    masa_berlaku_tahun: row.masaBerlakuTahun,
    is_seumur_hidup: row.isSeumurHidup,
    is_bawaan: row.isBawaan,
  };
}

function parseRequiredText(
  value: unknown,
  fieldName: string,
  maxLength: number
): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new ValidationError(`${fieldName} wajib diisi`);
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    throw new ValidationError(
      `${fieldName} maksimal ${maxLength} karakter`
    );
  }
  return trimmed;
}

export interface DokumenPayload {
  jenisId: number;
  jenis: string;
  namaDokumen: string;
  nomorDokumen: string;
  tanggalTerbit: Date | null;
  tanggalHabis: Date | null;
}

export type SortDokumenOption =
  | "id_asc"
  | "id_desc"
  | "sisa_hari_asc"
  | "sisa_hari_desc";

export interface DokumenQueryParams {
  search: string;
  status: StatusDokumen | null;
  jenis: string | null;
  sort: SortDokumenOption;
  page: number;
  limit: number;
}

const STATUS_QUERY_MAP = new Map<string, StatusDokumen>([
  ["aktif", "Aktif"],
  ["segera-habis", "Segera Habis"],
  ["segera habis", "Segera Habis"],
  ["kedaluwarsa", "Kedaluwarsa"],
  ["seumur-hidup", "Seumur Hidup"],
  ["seumur hidup", "Seumur Hidup"],
]);

const SORT_QUERY_MAP = new Map<string, SortDokumenOption>([
  ["id", "id_asc"],
  ["id:asc", "id_asc"],
  ["id_asc", "id_asc"],
  ["id:desc", "id_desc"],
  ["id_desc", "id_desc"],
  ["terbaru", "id_desc"],
  ["sisa_hari", "sisa_hari_asc"],
  ["sisa_hari:asc", "sisa_hari_asc"],
  ["sisa_hari_asc", "sisa_hari_asc"],
  ["sisa_hari:desc", "sisa_hari_desc"],
  ["sisa_hari_desc", "sisa_hari_desc"],
]);

const JENIS_KODE_SET = new Set(["KTP", "SIM", "STNK", "PASPOR", "CUSTOM"]);

function parsePositiveIntParam(
  raw: string | null,
  name: string,
  defaultValue: number,
  maxValue?: number
): number {
  if (raw === null || raw.trim() === "") {
    return defaultValue;
  }
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    throw new ValidationError(`${name} harus berupa bilangan bulat positif`);
  }
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new ValidationError(`${name} harus lebih besar dari 0`);
  }
  if (maxValue !== undefined && value > maxValue) {
    throw new ValidationError(`${name} maksimal ${maxValue}`);
  }
  return value;
}

export function parseDokumenQueryParams(
  searchParams: URLSearchParams
): DokumenQueryParams {
  const search = (searchParams.get("search") ?? "").trim();

  const rawStatus = (searchParams.get("status") ?? "").trim().toLowerCase();
  let status: StatusDokumen | null = null;
  if (rawStatus && rawStatus !== "semua") {
    const mapped = STATUS_QUERY_MAP.get(rawStatus);
    if (!mapped) {
      throw new ValidationError(
        "Parameter status tidak valid (gunakan: semua, aktif, segera-habis, kedaluwarsa, seumur-hidup)"
      );
    }
    status = mapped;
  }

  const rawJenis = (searchParams.get("jenis") ?? "").trim();
  const jenis =
    rawJenis && rawJenis.toLowerCase() !== "semua" ? rawJenis : null;

  const rawSort = (searchParams.get("sort") ?? "").trim().toLowerCase();
  let sort: SortDokumenOption =
    status === "Segera Habis" ? "sisa_hari_asc" : "id_asc";
  if (rawSort) {
    const mappedSort = SORT_QUERY_MAP.get(rawSort);
    if (!mappedSort) {
      throw new ValidationError(
        "Parameter sort tidak valid (gunakan: id, id:desc, sisa_hari, sisa_hari:desc)"
      );
    }
    sort = mappedSort;
  }

  const page = parsePositiveIntParam(searchParams.get("page"), "page", 1);
  const limit = parsePositiveIntParam(
    searchParams.get("limit"),
    "limit",
    10,
    100
  );

  return { search, status, jenis, sort, page, limit };
}

export function buildDokumenPrismaWhere(
  params: Pick<DokumenQueryParams, "search" | "jenis">
): Prisma.DokumenWhereInput {
  const conditions: Prisma.DokumenWhereInput[] = [];

  if (params.search) {
    conditions.push({
      OR: [
        { namaDokumen: { contains: params.search, mode: "insensitive" } },
        { nomorDokumen: { contains: params.search, mode: "insensitive" } },
      ],
    });
  }

  if (params.jenis) {
    const upper = params.jenis.toUpperCase();
    if (JENIS_KODE_SET.has(upper)) {
      conditions.push({ jenis: upper });
    } else {
      conditions.push({
        jenisDokumen: {
          nama: { equals: params.jenis, mode: "insensitive" },
        },
      });
    }
  }

  return conditions.length > 0 ? { AND: conditions } : {};
}

function bandingkanSisaHari(
  a: number | null,
  b: number | null,
  arah: "asc" | "desc"
): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return arah === "asc" ? a - b : b - a;
}

export function filterDanUrutkanDokumen(
  items: DokumenResponseItem[],
  options: { status: StatusDokumen | null; sort: SortDokumenOption }
): DokumenResponseItem[] {
  const filtered = options.status
    ? items.filter((item) => item.status === options.status)
    : [...items];

  filtered.sort((a, b) => {
    switch (options.sort) {
      case "sisa_hari_asc":
        return bandingkanSisaHari(a.sisa_hari, b.sisa_hari, "asc") || a.id - b.id;
      case "sisa_hari_desc":
        return bandingkanSisaHari(a.sisa_hari, b.sisa_hari, "desc") || a.id - b.id;
      case "id_desc":
        return b.id - a.id;
      case "id_asc":
      default:
        return a.id - b.id;
    }
  });

  return filtered;
}

export function paginasiDokumen(
  items: DokumenResponseItem[],
  page: number,
  limit: number
): { data: DokumenResponseItem[]; meta: PaginationMeta } {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const offset = (page - 1) * limit;

  return {
    data: items.slice(offset, offset + limit),
    meta: {
      total,
      page,
      limit,
      total_pages: totalPages,
    },
  };
}

export async function validateAndBuildDokumenPayload(
  body: Record<string, unknown>,
  existing?: DokumenWithJenis
): Promise<DokumenPayload> {
  const rawJenisId =
    body.jenis_id !== undefined ? body.jenis_id : existing?.jenisId;
  const rawJenis =
    body.jenis !== undefined ? body.jenis : existing?.jenis;

  let jenisRecord: JenisDokumen | null = null;

  if (rawJenisId !== undefined && rawJenisId !== null && rawJenisId !== "") {
    if (typeof rawJenisId !== "number" || !Number.isInteger(rawJenisId) || rawJenisId <= 0) {
      throw new ValidationError("jenis_id harus berupa bilangan bulat positif");
    }
    jenisRecord = await prisma.jenisDokumen.findUnique({
      where: { id: rawJenisId },
    });
    if (!jenisRecord) {
      throw new ValidationError("jenis_dokumen tidak ditemukan");
    }
  } else if (typeof rawJenis === "string" && rawJenis.trim()) {
    const namaJenis = rawJenis.trim();
    if (namaJenis.toUpperCase() === "CUSTOM") {
      throw new ValidationError("jenis_id wajib diisi untuk dokumen CUSTOM");
    }
    jenisRecord = await prisma.jenisDokumen.findFirst({
      where: {
        nama: { equals: namaJenis, mode: "insensitive" },
      },
    });
    if (!jenisRecord) {
      throw new ValidationError(`Jenis dokumen '${namaJenis}' tidak ditemukan`);
    }
  } else {
    throw new ValidationError("jenis atau jenis_id wajib diisi");
  }

  const namaDokumen = parseRequiredText(
    body.nama_dokumen !== undefined ? body.nama_dokumen : existing?.namaDokumen,
    "nama_dokumen",
    100
  );
  const nomorDokumen = parseRequiredText(
    body.nomor_dokumen !== undefined ? body.nomor_dokumen : existing?.nomorDokumen,
    "nomor_dokumen",
    50
  );

  const jenisKode = jenisRecord.isBawaan
    ? jenisRecord.nama.toUpperCase()
    : "CUSTOM";

  let tanggalTerbit: Date | null = null;
  if (body.tanggal_terbit !== undefined) {
    if (body.tanggal_terbit !== null && body.tanggal_terbit !== "") {
      tanggalTerbit = parseDateInput(body.tanggal_terbit, "tanggal_terbit");
    }
  } else if (existing?.tanggalTerbit) {
    tanggalTerbit = existing.tanggalTerbit;
  }

  let masaBerlakuTahun: number | null = jenisRecord.isSeumurHidup
    ? null
    : jenisRecord.masaBerlakuTahun;

  if (
    jenisKode === "PASPOR" &&
    existing?.tanggalTerbit &&
    existing?.tanggalHabis &&
    body.masa_berlaku_tahun === undefined
  ) {
    const selisihTahun =
      existing.tanggalHabis.getUTCFullYear() -
      existing.tanggalTerbit.getUTCFullYear();
    if (selisihTahun === 10) {
      masaBerlakuTahun = 10;
    }
  }

  if (body.masa_berlaku_tahun !== undefined && body.masa_berlaku_tahun !== null && body.masa_berlaku_tahun !== "") {
    const tahunInput = body.masa_berlaku_tahun;
    if (typeof tahunInput !== "number" || !Number.isInteger(tahunInput) || tahunInput <= 0) {
      throw new ValidationError(
        "masa_berlaku_tahun harus berupa bilangan bulat positif"
      );
    }

    if (jenisKode === "KTP" || jenisRecord.isSeumurHidup) {
      throw new ValidationError(
        `Dokumen ${jenisRecord.nama} bersifat seumur hidup dan tidak memiliki masa berlaku tahun`
      );
    }

    if (
      jenisKode === "CUSTOM" &&
      jenisRecord.masaBerlakuTahun !== null &&
      tahunInput !== jenisRecord.masaBerlakuTahun
    ) {
      throw new ValidationError(
        `Masa berlaku ${jenisRecord.nama} harus ${jenisRecord.masaBerlakuTahun} tahun`
      );
    }

    if ((jenisKode === "SIM" || jenisKode === "STNK") && tahunInput !== 5) {
      throw new ValidationError(`Masa berlaku ${jenisKode} harus 5 tahun`);
    }

    masaBerlakuTahun = tahunInput;
  }

  let tanggalHabisManual: Date | null | undefined = undefined;
  const hasManualTanggalHabis = Object.prototype.hasOwnProperty.call(
    body,
    "tanggal_habis"
  );

  if (hasManualTanggalHabis) {
    if (body.tanggal_habis === null || body.tanggal_habis === "") {
      tanggalHabisManual = null;
    } else {
      tanggalHabisManual = parseDateInput(body.tanggal_habis, "tanggal_habis");
    }
  }

  try {
    const dokumenOop = createDokumen(
      jenisKode,
      tanggalTerbit,
      masaBerlakuTahun,
      tanggalHabisManual
    );

    return {
      jenisId: jenisRecord.id,
      jenis: jenisKode,
      namaDokumen,
      nomorDokumen,
      tanggalTerbit,
      tanggalHabis: dokumenOop.getTanggalHabis(),
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Data dokumen tidak valid";
    throw new ValidationError(message);
  }
}
