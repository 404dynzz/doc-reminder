import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  parseDokumenQueryParams,
  filterDanUrutkanDokumen,
  paginasiDokumen,
  type DokumenResponseItem,
} from "./dokumen-service";
import { ValidationError } from "./api-response";

const SAMPLE_ITEMS: DokumenResponseItem[] = [
  {
    id: 1,
    jenis_id: 1,
    jenis: "KTP",
    jenis_nama: "KTP",
    nama_dokumen: "KTP Aldino (contoh)",
    nomor_dokumen: "187xxxxxxxxxxx",
    tanggal_terbit: "2020-01-15",
    tanggal_habis: null,
    masa_berlaku_tahun: null,
    sisa_hari: null,
    status: "Seumur Hidup",
  },
  {
    id: 2,
    jenis_id: 2,
    jenis: "SIM",
    jenis_nama: "SIM",
    nama_dokumen: "SIM A",
    nomor_dokumen: "SIM-2021-0001",
    tanggal_terbit: "2021-12-10",
    tanggal_habis: "2026-12-10",
    masa_berlaku_tahun: 5,
    sisa_hari: 12,
    status: "Segera Habis",
  },
  {
    id: 3,
    jenis_id: 2,
    jenis: "SIM",
    jenis_nama: "SIM",
    nama_dokumen: "SIM C",
    nomor_dokumen: "SIM-2021-0002",
    tanggal_terbit: "2021-12-03",
    tanggal_habis: "2026-12-03",
    masa_berlaku_tahun: 5,
    sisa_hari: 5,
    status: "Segera Habis",
  },
  {
    id: 4,
    jenis_id: 3,
    jenis: "STNK",
    jenis_nama: "STNK",
    nama_dokumen: "STNK Motor Beat",
    nomor_dokumen: "STNK-2019-0002",
    tanggal_terbit: "2021-06-01",
    tanggal_habis: "2026-06-01",
    masa_berlaku_tahun: 5,
    sisa_hari: -180,
    status: "Kedaluwarsa",
  },
  {
    id: 5,
    jenis_id: 4,
    jenis: "PASPOR",
    jenis_nama: "PASPOR",
    nama_dokumen: "Paspor Biasa",
    nomor_dokumen: "P-0000001",
    tanggal_terbit: "2023-03-20",
    tanggal_habis: "2028-03-20",
    masa_berlaku_tahun: 5,
    sisa_hari: 478,
    status: "Aktif",
  },
];

describe("Query parsing, filter, sorting, dan pagination dokumen", () => {
  it("parseDokumenQueryParams mengembalikan default aman saat query kosong", () => {
    const parsed = parseDokumenQueryParams(new URLSearchParams());
    assert.deepEqual(parsed, {
      search: "",
      status: null,
      jenis: null,
      sort: "id_asc",
      page: 1,
      limit: 10,
    });
  });

  it("parseDokumenQueryParams mem-parsing search, status, jenis, sort, page, dan limit", () => {
    const params = new URLSearchParams(
      "search=SIM&status=segera-habis&jenis=sim&sort=sisa_hari&page=2&limit=5"
    );
    const parsed = parseDokumenQueryParams(params);
    assert.deepEqual(parsed, {
      search: "SIM",
      status: "Segera Habis",
      jenis: "sim",
      sort: "sisa_hari_asc",
      page: 2,
      limit: 5,
    });
  });

  it("parseDokumenQueryParams melempar ValidationError untuk status, sort, page, atau limit tidak valid", () => {
    assert.throws(
      () => parseDokumenQueryParams(new URLSearchParams("status=tidak-ada")),
      ValidationError
    );
    assert.throws(
      () => parseDokumenQueryParams(new URLSearchParams("sort=ngasal")),
      ValidationError
    );
    assert.throws(
      () => parseDokumenQueryParams(new URLSearchParams("page=0")),
      ValidationError
    );
    assert.throws(
      () => parseDokumenQueryParams(new URLSearchParams("limit=abc")),
      ValidationError
    );
    assert.throws(
      () => parseDokumenQueryParams(new URLSearchParams("limit=200")),
      ValidationError
    );
  });

  it("filterDanUrutkanDokumen memfilter Segera Habis dan mengurutkan sisa_hari terkecil lebih dulu", () => {
    const hasil = filterDanUrutkanDokumen(SAMPLE_ITEMS, {
      status: "Segera Habis",
      sort: "sisa_hari_asc",
    });
    assert.equal(hasil.length, 2);
    assert.deepEqual(
      hasil.map((x) => x.sisa_hari),
      [5, 12]
    );
  });

  it("filterDanUrutkanDokumen dengan sort sisa_hari_asc menaruh nilai null (Seumur Hidup) di akhir", () => {
    const hasil = filterDanUrutkanDokumen(SAMPLE_ITEMS, {
      status: null,
      sort: "sisa_hari_asc",
    });
    assert.deepEqual(
      hasil.map((x) => x.sisa_hari),
      [-180, 5, 12, 478, null]
    );
  });

  it("paginasiDokumen memotong halaman dan menghitung meta total serta total_pages", () => {
    const page1 = paginasiDokumen(SAMPLE_ITEMS, 1, 2);
    assert.equal(page1.data.length, 2);
    assert.deepEqual(
      page1.data.map((x) => x.id),
      [1, 2]
    );
    assert.deepEqual(page1.meta, {
      total: 5,
      page: 1,
      limit: 2,
      total_pages: 3,
    });

    const page3 = paginasiDokumen(SAMPLE_ITEMS, 3, 2);
    assert.deepEqual(
      page3.data.map((x) => x.id),
      [5]
    );
  });
});
