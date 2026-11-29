"use client";

import { useState, type FormEvent } from "react";
import type { JenisDokumenItem } from "@/lib/format-ui";

interface JenisCustomFormProps {
  onSuccess: (created: JenisDokumenItem) => void;
  onCancel?: () => void;
}

export function JenisCustomForm({ onSuccess, onCancel }: JenisCustomFormProps) {
  const [nama, setNama] = useState("");
  const [masaBerlakuTahun, setMasaBerlakuTahun] = useState("2");
  const [isSeumurHidup, setIsSeumurHidup] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!nama.trim()) {
      setErrorMessage("Nama jenis dokumen wajib diisi.");
      return;
    }

    const parsedTahun = Number(masaBerlakuTahun);
    if (!isSeumurHidup && (!Number.isInteger(parsedTahun) || parsedTahun <= 0)) {
      setErrorMessage("Masa berlaku tahun harus bilangan bulat positif.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/jenis-dokumen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: nama.trim(),
          is_seumur_hidup: isSeumurHidup,
          masa_berlaku_tahun: isSeumurHidup ? null : parsedTahun,
        }),
      });
      const json = await response.json();

      if (!response.ok || !json.success) {
        setErrorMessage(
          json?.error?.message ?? "Gagal menyimpan jenis dokumen baru."
        );
        return;
      }

      setNama("");
      setMasaBerlakuTahun("2");
      setIsSeumurHidup(false);
      onSuccess(json.data as JenisDokumenItem);
    } catch {
      setErrorMessage("Tidak dapat menghubungi server saat menyimpan jenis baru.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="jenis-form-heading"
      className="rounded-[24px] sm:rounded-[28px] bg-studio-mist p-5 sm:p-7"
    >
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-hairline-silver">
        <div>
          <h2
            id="jenis-form-heading"
            className="font-[family-name:var(--font-display)] text-[20px] sm:text-[22px] leading-[1.2] font-semibold text-ink"
          >
            Tambah Jenis Baru
          </h2>
          <p className="mt-1 text-[14px] tracking-[-0.224px] text-slate">
            Kategori custom memakai class DokumenUmum untuk menghitung masa berlaku.
          </p>
        </div>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 rounded-full border border-steel text-[13px] font-normal text-ink hover:border-ink transition-colors"
          >
            Tutup
          </button>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="jenis-nama-input"
            className="text-[13px] font-medium tracking-[-0.12px] text-ink"
          >
            Nama Jenis Dokumen
          </label>
          <input
            id="jenis-nama-input"
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: Sertifikat AWS"
            className="w-full min-h-[44px] bg-gallery-white rounded-[980px] px-5 text-[14px] text-ink border border-steel placeholder:text-slate focus:border-pricing-blue"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="jenis-tahun-input"
            className="text-[13px] font-medium tracking-[-0.12px] text-ink"
          >
            Masa Berlaku (Tahun)
          </label>
          <input
            id="jenis-tahun-input"
            type="number"
            min={1}
            step={1}
            disabled={isSeumurHidup}
            value={isSeumurHidup ? "" : masaBerlakuTahun}
            onChange={(e) => setMasaBerlakuTahun(e.target.value)}
            placeholder={isSeumurHidup ? "Seumur hidup" : "Contoh: 2"}
            className="w-full min-h-[44px] bg-gallery-white rounded-[980px] px-5 text-[14px] text-ink border border-steel placeholder:text-slate disabled:bg-control-gray disabled:text-slate disabled:border-hairline-silver focus:border-pricing-blue"
          />
        </div>

        <label
          htmlFor="jenis-seumur-hidup"
          className={`flex items-start gap-3.5 min-h-[48px] w-full rounded-[16px] px-4 py-3 border transition-colors cursor-pointer ${
            isSeumurHidup
              ? "bg-gallery-white border-pricing-blue ring-1 ring-pricing-blue/30"
              : "bg-gallery-white border-hairline-silver hover:border-steel"
          }`}
        >
          <input
            id="jenis-seumur-hidup"
            type="checkbox"
            checked={isSeumurHidup}
            onChange={(e) => setIsSeumurHidup(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 rounded border-2 border-steel accent-pricing-blue cursor-pointer"
          />
          <span className="flex flex-col">
            <span className="text-[14px] font-medium text-ink leading-[1.3]">
              Dokumen ini berlaku seumur hidup
            </span>
            <span className="mt-0.5 text-[12px] text-slate leading-[1.35]">
              Centang jika dokumen tidak memiliki tanggal kedaluwarsa.
            </span>
          </span>
        </label>

        {errorMessage ? (
          <p
            role="alert"
            className="text-[14px] font-medium tracking-[-0.12px] text-launch-orange"
          >
            Validasi gagal: {errorMessage}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="min-h-[44px] px-7 rounded-full bg-pricing-blue text-gallery-white text-[14px] font-medium hover:opacity-95 disabled:opacity-60 transition-opacity"
          >
            {submitting ? "Menyimpan..." : "Simpan Jenis"}
          </button>
          {onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[44px] px-6 rounded-full bg-transparent text-ink text-[14px] font-normal border border-steel hover:border-ink transition-colors"
            >
              Batal
            </button>
          ) : null}
        </div>
      </form>
    </section>
  );
}
