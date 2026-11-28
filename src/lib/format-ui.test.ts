import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatTanggalIndonesia,
  formatSisaHariLabel,
  hitungPreviewTanggalHabis,
} from "./format-ui";

describe("Helper format UI DocReminder", () => {
  it("formatTanggalIndonesia memformat YYYY-MM-DD menjadi DD Bln YYYY", () => {
    assert.equal(formatTanggalIndonesia("2026-12-10"), "10 Des 2026");
    assert.equal(formatTanggalIndonesia("2020-01-15"), "15 Jan 2020");
    assert.equal(formatTanggalIndonesia("2023-03-20"), "20 Mar 2023");
    assert.equal(formatTanggalIndonesia(null), "-");
  });

  it("formatSisaHariLabel memformat sisa hari atau Seumur Hidup", () => {
    assert.equal(formatSisaHariLabel(12), "12 HARI");
    assert.equal(formatSisaHariLabel(-180), "-180 HARI");
    assert.equal(formatSisaHariLabel(0), "0 HARI");
    assert.equal(formatSisaHariLabel(null), "-");
  });

  it("hitungPreviewTanggalHabis memakai subclass OOP untuk menghitung preview tanggal habis", () => {
    assert.equal(
      hitungPreviewTanggalHabis("KTP", "", null, true),
      "SEUMUR HIDUP"
    );
    assert.equal(
      hitungPreviewTanggalHabis("SIM", "2021-12-10", 5, false),
      "10 Des 2026"
    );
    assert.equal(
      hitungPreviewTanggalHabis("PASPOR", "2023-03-20", 10, false),
      "20 Mar 2033"
    );
    assert.equal(
      hitungPreviewTanggalHabis("CUSTOM", "2025-08-15", 2, false),
      "15 Agu 2027"
    );
    assert.equal(
      hitungPreviewTanggalHabis("SIM", "", 5, false),
      null
    );
  });
});
