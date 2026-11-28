import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  Dokumen,
  KtpDokumen,
  SimDokumen,
  StnkDokumen,
  PasporDokumen,
  DokumenUmum,
  createDokumen,
} from "./dokumen";

function utcDate(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

describe("OOP Dokumen dan Factory", () => {
  const ref28Nov = utcDate("2026-11-28");

  it("KtpDokumen menghasilkan tanggalHabis null, sisaHari null, dan status Seumur Hidup", () => {
    const ktp = createDokumen("KTP", utcDate("2020-01-15"));
    assert.ok(ktp instanceof Dokumen);
    assert.ok(ktp instanceof KtpDokumen);
    assert.equal(ktp.hitungTanggalHabis(), null);
    assert.equal(ktp.getTanggalHabis(), null);
    assert.equal(ktp.hitungSisaHari(ref28Nov), null);
    assert.equal(ktp.tentukanStatus(ref28Nov), "Seumur Hidup");
    assert.equal(ktp.validasiTanggalHabis(null), true);
    assert.equal(ktp.validasiTanggalHabis(utcDate("2030-01-15")), false);
  });

  it("SimDokumen menghitung tanggal terbit + 5 tahun dan sisa hari 12 per 28 Nov 2026", () => {
    const sim = createDokumen("SIM", utcDate("2021-12-10"));
    assert.ok(sim instanceof Dokumen);
    assert.ok(sim instanceof SimDokumen);
    assert.equal(sim.hitungTanggalHabis()?.toISOString().slice(0, 10), "2026-12-10");
    assert.equal(sim.hitungSisaHari(ref28Nov), 12);
    assert.equal(sim.tentukanStatus(ref28Nov), "Segera Habis");
    assert.equal(sim.validasiTanggalHabis(utcDate("2026-12-10")), true);
    assert.equal(sim.validasiTanggalHabis(utcDate("2024-12-10")), false);
  });

  it("StnkDokumen menghitung + 5 tahun dan status Kedaluwarsa untuk -180 hari", () => {
    const stnk = createDokumen("STNK", utcDate("2021-06-01"));
    assert.ok(stnk instanceof Dokumen);
    assert.ok(stnk instanceof StnkDokumen);
    assert.equal(stnk.hitungTanggalHabis()?.toISOString().slice(0, 10), "2026-06-01");
    assert.equal(stnk.hitungSisaHari(ref28Nov), -180);
    assert.equal(stnk.tentukanStatus(ref28Nov), "Kedaluwarsa");
    assert.equal(stnk.validasiTanggalHabis(utcDate("2026-06-01")), true);
    assert.equal(stnk.validasiTanggalHabis(utcDate("2023-06-01")), false);
  });

  it("PasporDokumen mendukung 5 dan 10 tahun serta menolak 7 tahun", () => {
    const paspor5 = createDokumen("PASPOR", utcDate("2023-03-20"), 5);
    assert.ok(paspor5 instanceof PasporDokumen);
    assert.equal(paspor5.hitungTanggalHabis()?.toISOString().slice(0, 10), "2028-03-20");
    assert.equal(paspor5.hitungSisaHari(ref28Nov), 478);
    assert.equal(paspor5.tentukanStatus(ref28Nov), "Aktif");

    const paspor10 = createDokumen("PASPOR", utcDate("2023-03-20"), 10);
    assert.equal(paspor10.hitungTanggalHabis()?.toISOString().slice(0, 10), "2033-03-20");

    assert.equal(paspor5.validasiTanggalHabis(utcDate("2028-03-20")), true);
    assert.equal(paspor5.validasiTanggalHabis(utcDate("2033-03-20")), true);
    assert.equal(paspor5.validasiTanggalHabis(utcDate("2030-03-20")), false);

    assert.throws(() => createDokumen("PASPOR", utcDate("2023-03-20"), 7), /5 atau 10/);
  });

  it("DokumenUmum menghitung masa berlaku custom dan mendukung custom seumur hidup", () => {
    const toefl = createDokumen("CUSTOM", utcDate("2025-08-15"), 2);
    assert.ok(toefl instanceof Dokumen);
    assert.ok(toefl instanceof DokumenUmum);
    assert.equal(toefl.hitungTanggalHabis()?.toISOString().slice(0, 10), "2027-08-15");
    assert.equal(toefl.hitungSisaHari(ref28Nov), 260);
    assert.equal(toefl.tentukanStatus(ref28Nov), "Aktif");
    assert.equal(toefl.validasiTanggalHabis(utcDate("2027-08-15")), true);
    assert.equal(toefl.validasiTanggalHabis(utcDate("2028-08-15")), false);

    const seumur = createDokumen("CUSTOM", utcDate("2025-08-15"), null);
    assert.equal(seumur.hitungTanggalHabis(), null);
    assert.equal(seumur.tentukanStatus(ref28Nov), "Seumur Hidup");
    assert.equal(seumur.validasiTanggalHabis(null), true);

    assert.throws(() => createDokumen("CUSTOM", utcDate("2025-08-15"), 0));
    assert.throws(() => createDokumen("CUSTOM", utcDate("2025-08-15"), -2));
  });

  it("tentukanStatus mematuhi batas H-0, H-7, H-8, H-30, H-31, dan lewat 1 hari", () => {
    // Terbit 2021-11-28 -> habis 2026-11-28
    const sim = createDokumen("SIM", utcDate("2021-11-28"));
    assert.equal(sim.tentukanStatus(utcDate("2026-11-28")), "Segera Habis"); // 0 hari
    assert.equal(sim.tentukanStatus(utcDate("2026-11-21")), "Segera Habis"); // 7 hari
    assert.equal(sim.tentukanStatus(utcDate("2026-11-20")), "Segera Habis"); // 8 hari
    assert.equal(sim.tentukanStatus(utcDate("2026-10-29")), "Segera Habis"); // 30 hari
    assert.equal(sim.tentukanStatus(utcDate("2026-10-28")), "Aktif"); // 31 hari
    assert.equal(sim.tentukanStatus(utcDate("2026-11-29")), "Kedaluwarsa"); // -1 hari
  });

  it("setTanggalHabis menjaga enkapsulasi dengan validasi subclass", () => {
    const sim = createDokumen("SIM", utcDate("2021-12-10"));
    assert.throws(() => sim.setTanggalHabis(utcDate("2025-12-10")));
    sim.setTanggalHabis(utcDate("2026-12-10"));
    assert.equal(sim.getTanggalHabis()?.toISOString().slice(0, 10), "2026-12-10");
  });

  it("menangani tanggal kabisat 29 Februari saat ditambah tahun", () => {
    const simKabisat = createDokumen("SIM", utcDate("2024-02-29"));
    assert.equal(simKabisat.hitungTanggalHabis()?.toISOString().slice(0, 10), "2029-02-28");
  });
});
