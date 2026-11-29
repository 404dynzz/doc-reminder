"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  hitungPreviewTanggalHabis,
  type DokumenItem,
  type JenisDokumenItem,
} from "@/lib/format-ui";

interface DokumenFormProps {
  jenisList: JenisDokumenItem[];
  editingItem: DokumenItem | null;
  onSuccess: (saved: DokumenItem) => void;
  cancelHref?: string;
  onCancel?: () => void;
}

function resolveInitialMasaBerlaku(
  editingItem: DokumenItem | null,
  jenisRecord: JenisDokumenItem | undefined
): string {
  if (
    editingItem &&
    editingItem.jenis === "PASPOR" &&
    editingItem.tanggal_terbit &&
    editingItem.tanggal_habis
  ) {
    const startYear = Number(editingItem.tanggal_terbit.slice(0, 4));
    const endYear = Number(editingItem.tanggal_habis.slice(0, 4));
    if (endYear - startYear === 10) {
      return "10";
    }
    return "5";
  }
  if (jenisRecord && jenisRecord.masa_berlaku_tahun !== null) {
    return String(jenisRecord.masa_berlaku_tahun);
  }
  return "5";
}

export function DokumenForm({
  jenisList,
  editingItem,
  onSuccess,
  cancelHref,
  onCancel,
}: DokumenFormProps) {
  const defaultJenis = editingItem
    ? jenisList.find((j) => j.id === editingItem.jenis_id)
    : jenisList.find((j) => j.nama.toUpperCase() === "SIM") ?? jenisList[0];

  const [jenisId, setJenisId] = useState<number>(defaultJenis?.id ?? 0);
  const [namaDokumen, setNamaDokumen] = useState(
    editingItem?.nama_dokumen ?? ""
  );
  const [nomorDokumen, setNomorDokumen] = useState(
    editingItem?.nomor_dokumen ?? ""
  );
  const [tanggalTerbit, setTanggalTerbit] = useState(
    editingItem?.tanggal_terbit ?? ""
  );
  const [masaBerlakuTahun, setMasaBerlakuTahun] = useState(
    resolveInitialMasaBerlaku(editingItem, defaultJenis)
  );
  const [isManualTanggalHabis, setIsManualTanggalHabis] = useState(false);
  const [tanggalHabisManual, setTanggalHabisManual] = useState(
    editingItem?.tanggal_habis ?? ""
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedJenis = jenisList.find((j) => j.id === jenisId);
  const jenisKode = selectedJenis
    ? selectedJenis.is_bawaan
      ? selectedJenis.nama.toUpperCase()
      : "CUSTOM"
    : "CUSTOM";
  const isSeumurHidup =
    jenisKode === "KTP" || Boolean(selectedJenis?.is_seumur_hidup);
  const isPaspor = jenisKode === "PASPOR";

  const activeMasaBerlaku = isSeumurHidup
    ? null
    : isPaspor
      ? Number(masaBerlakuTahun)
      : (selectedJenis?.masa_berlaku_tahun ?? null);

  const previewText = hitungPreviewTanggalHabis(
    jenisKode,
    tanggalTerbit,
    activeMasaBerlaku,
    isSeumurHidup
  );

  function handleChangeJenis(nextId: number) {
    setJenisId(nextId);
    setErrorMessage(null);
    const nextJenis = jenisList.find((j) => j.id === nextId);
    if (nextJenis) {
      if (nextJenis.is_seumur_hidup || nextJenis.nama.toUpperCase() === "KTP") {
        setIsManualTanggalHabis(false);
        setTanggalHabisManual("");
      } else if (nextJenis.masa_berlaku_tahun !== null) {
        setMasaBerlakuTahun(String(nextJenis.masa_berlaku_tahun));
      }
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!selectedJenis) {
      setErrorMessage("Jenis dokumen wajib dipilih.");
      return;
    }

    const payload: Record<string, unknown> = {
      jenis_id: selectedJenis.id,
      jenis: jenisKode,
      nama_dokumen: namaDokumen.trim(),
      nomor_dokumen: nomorDokumen.trim(),
      tanggal_terbit: tanggalTerbit ? tanggalTerbit : null,
    };

    if (!isSeumurHidup && activeMasaBerlaku !== null) {
      payload.masa_berlaku_tahun = activeMasaBerlaku;
    }

    if (isManualTanggalHabis && !isSeumurHidup) {
      payload.tanggal_habis = tanggalHabisManual ? tanggalHabisManual : null;
    }

    setSubmitting(true);
    try {
      const endpoint = editingItem
        ? `/api/dokumen/${editingItem.id}`
        : "/api/dokumen";
      const method = editingItem ? "PUT" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await response.json();

      if (!response.ok || !json.success) {
        setErrorMessage(
          json?.error?.message ?? "Gagal menyimpan data dokumen."
        );
        return;
      }

      onSuccess(json.data as DokumenItem);
    } catch {
      setErrorMessage("Tidak dapat menghubungi server saat menyimpan dokumen.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="dokumen-form-heading"
      className="rounded-[24px] sm:rounded-[28px] bg-studio-mist p-5 sm:p-8"
    >
      <div className="pb-5 border-b border-hairline-silver">
        <h2
          id="dokumen-form-heading"
          className="font-[family-name:var(--font-display)] text-[22px] sm:text-[24px] leading-[1.14] font-semibold text-ink"
        >
          {editingItem ? "Ubah Data Dokumen" : "Data Dokumen"}
        </h2>
        <p className="mt-1 text-[14px] tracking-[-0.224px] text-slate">
          Tanggal habis dihitung otomatis oleh subclass OOP atau bisa diisi manual untuk divalidasi server.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="dokumen-jenis-select"
              className="text-[13px] font-medium tracking-[-0.12px] text-ink"
            >
              Jenis Dokumen
            </label>
            <select
              id="dokumen-jenis-select"
              value={jenisId}
              onChange={(e) => handleChangeJenis(Number(e.target.value))}
              className="w-full min-h-[44px] bg-gallery-white rounded-[980px] px-5 text-[14px] text-ink border border-steel focus:border-pricing-blue"
            >
              {jenisList.map((jenis) => (
                <option key={jenis.id} value={jenis.id}>
                  {jenis.is_bawaan
                    ? jenis.nama
                    : `${jenis.nama} (Custom${jenis.is_seumur_hidup ? ", Seumur Hidup" : `, ${jenis.masa_berlaku_tahun} thn`})`}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="dokumen-nama-input"
              className="text-[13px] font-medium tracking-[-0.12px] text-ink"
            >
              Nama Dokumen
            </label>
            <input
              id="dokumen-nama-input"
              type="text"
              value={namaDokumen}
              onChange={(e) => setNamaDokumen(e.target.value)}
              placeholder="Contoh: SIM A"
              className="w-full min-h-[44px] bg-gallery-white rounded-[980px] px-5 text-[14px] text-ink border border-steel placeholder:text-slate focus:border-pricing-blue"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="dokumen-nomor-input"
              className="text-[13px] font-medium tracking-[-0.12px] text-ink"
            >
              Nomor Dokumen (Fiktif)
            </label>
            <input
              id="dokumen-nomor-input"
              type="text"
              value={nomorDokumen}
              onChange={(e) => setNomorDokumen(e.target.value)}
              placeholder="Contoh: SIM-2021-0001"
              className="w-full min-h-[44px] bg-gallery-white rounded-[980px] px-5 text-[14px] text-ink border border-steel placeholder:text-slate focus:border-pricing-blue"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="dokumen-terbit-input"
              className="text-[13px] font-medium tracking-[-0.12px] text-ink"
            >
              {isSeumurHidup ? "Tanggal Terbit (Opsional)" : "Tanggal Terbit"}
            </label>
            <input
              id="dokumen-terbit-input"
              type="date"
              value={tanggalTerbit}
              onChange={(e) => setTanggalTerbit(e.target.value)}
              className="w-full min-h-[44px] bg-gallery-white rounded-[980px] px-5 text-[14px] text-ink border border-steel focus:border-pricing-blue"
            />
          </div>

          {!isSeumurHidup ? (
            <div className="flex flex-col gap-2">
              {isPaspor ? (
                <>
                  <label
                    htmlFor="dokumen-masa-berlaku"
                    className="text-[13px] font-medium tracking-[-0.12px] text-ink"
                  >
                    Masa Berlaku Tahun
                  </label>
                  <select
                    id="dokumen-masa-berlaku"
                    value={masaBerlakuTahun}
                    onChange={(e) => setMasaBerlakuTahun(e.target.value)}
                    className="w-full min-h-[44px] bg-gallery-white rounded-[980px] px-5 text-[14px] text-ink border border-steel focus:border-pricing-blue"
                  >
                    <option value="5">5 Tahun</option>
                    <option value="10">10 Tahun</option>
                  </select>
                </>
              ) : (
                <>
                  <span className="text-[13px] font-medium tracking-[-0.12px] text-ink">
                    Masa Berlaku Tahun
                  </span>
                  <div className="min-h-[44px] px-5 rounded-[980px] bg-gallery-white border border-hairline-silver flex items-center text-[14px] text-slate">
                    {activeMasaBerlaku} Tahun (sesuai aturan jenis)
                  </div>
                </>
              )}
            </div>
          ) : null}

          <div className="flex flex-col gap-2 justify-end">
            <span className="text-[13px] font-medium tracking-[-0.12px] text-ink">
              Preview Tanggal Habis (OOP)
            </span>
            <div className="min-h-[44px] px-5 rounded-[20px] bg-gallery-white border border-hairline-silver flex items-center text-[14px] tabular-nums">
              <span className="text-slate mr-2">Hasil hitung:</span>
              <span className="font-semibold text-ink">
                {previewText ?? "Isi tanggal terbit"}
              </span>
            </div>
          </div>
        </div>

        {!isSeumurHidup ? (
          <div className="flex flex-col gap-4 pt-1">
            <label
              htmlFor="dokumen-manual-toggle"
              className={`flex items-start gap-3.5 min-h-[48px] w-full sm:w-fit rounded-[16px] px-4 py-3 border transition-colors cursor-pointer ${
                isManualTanggalHabis
                  ? "bg-gallery-white border-pricing-blue ring-1 ring-pricing-blue/30"
                  : "bg-gallery-white border-hairline-silver hover:border-steel"
              }`}
            >
              <input
                id="dokumen-manual-toggle"
                type="checkbox"
                checked={isManualTanggalHabis}
                onChange={(e) => setIsManualTanggalHabis(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 rounded border-2 border-steel accent-pricing-blue cursor-pointer"
              />
              <span className="flex flex-col">
                <span className="text-[14px] font-medium text-ink leading-[1.3]">
                  Saya tahu tanggal habisnya (edit manual)
                </span>
                <span className="mt-0.5 text-[12px] text-slate leading-[1.35]">
                  Centang jika ingin mengisi tanggal habis sendiri tanpa hitungan otomatis.
                </span>
              </span>
            </label>

            {isManualTanggalHabis ? (
              <div className="flex flex-col gap-2 max-w-sm">
                <label
                  htmlFor="dokumen-habis-manual"
                  className="text-[13px] font-medium tracking-[-0.12px] text-ink"
                >
                  Tanggal Habis Manual (Divalidasi Server)
                </label>
                <input
                  id="dokumen-habis-manual"
                  type="date"
                  value={tanggalHabisManual}
                  onChange={(e) => setTanggalHabisManual(e.target.value)}
                  className="w-full min-h-[44px] bg-gallery-white rounded-[980px] px-5 text-[14px] text-ink border border-steel focus:border-pricing-blue"
                />
              </div>
            ) : null}
          </div>
        ) : null}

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
            {submitting
              ? "Menyimpan..."
              : editingItem
                ? "Simpan Perubahan"
                : "Simpan Dokumen"}
          </button>

          {cancelHref ? (
            <Link
              href={cancelHref}
              className="min-h-[44px] px-6 rounded-full bg-transparent text-ink text-[14px] font-normal border border-steel hover:border-ink transition-colors inline-flex items-center"
            >
              Batal
            </Link>
          ) : onCancel ? (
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
