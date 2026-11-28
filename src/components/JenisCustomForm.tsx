"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { JenisDokumenItem } from "@/lib/format-ui";

interface JenisCustomFormProps {
  onSuccess: (created: JenisDokumenItem) => void;
  onCancel: () => void;
}

export function JenisCustomForm({ onSuccess, onCancel }: JenisCustomFormProps) {
  const [nama, setNama] = useState("");
  const [masaBerlakuTahun, setMasaBerlakuTahun] = useState("2");
  const [isSeumurHidup, setIsSeumurHidup] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCancel();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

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
      className="rounded-[28px] bg-studio-mist p-6 sm:p-8"
    >
      <div className="flex items-center justify-between gap-4 pb-5 border-b border-hairline-silver">
        <div>
          <h2
            id="jenis-form-heading"
            className="font-[family-name:var(--font-display)] text-[24px] leading-[1.14] font-semibold text-ink"
          >
            Tambah Jenis Dokumen Baru
          </h2>
          <p className="mt-1 text-[14px] tracking-[-0.224px] text-slate">
            Tambahkan kategori dokumen di luar 4 jenis bawaan (KTP, SIM, STNK, Paspor).
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] px-5 rounded-full border border-steel text-[13px] font-normal text-ink hover:border-ink transition-colors"
        >
          Tutup
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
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
        </div>

        <label
          htmlFor="jenis-seumur-hidup"
          className="inline-flex items-center gap-3 min-h-[44px] w-fit text-[14px] text-ink"
        >
          <input
            id="jenis-seumur-hidup"
            type="checkbox"
            checked={isSeumurHidup}
            onChange={(e) => setIsSeumurHidup(e.target.checked)}
            className="h-4 w-4 accent-pricing-blue"
          />
          <span>Dokumen ini berlaku seumur hidup</span>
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
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-6 rounded-full bg-transparent text-ink text-[14px] font-normal border border-steel hover:border-ink transition-colors"
          >
            Batal
          </button>
        </div>
      </form>
    </section>
  );
}
