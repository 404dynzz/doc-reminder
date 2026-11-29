"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  formatSisaHariLabel,
  formatTanggalIndonesia,
  type DokumenItem,
  type JenisDokumenItem,
} from "@/lib/format-ui";
import { AnimatedCard } from "./AnimatedCard";
import { JenisLabel, StatusLabel } from "./DokumenBadges";
import { DokumenForm } from "./DokumenForm";

interface DokumenDetailViewProps {
  dokumenId: string;
}

export function DokumenDetailView({ dokumenId }: DokumenDetailViewProps) {
  const router = useRouter();
  const [item, setItem] = useState<DokumenItem | null>(null);
  const [jenisList, setJenisList] = useState<JenisDokumenItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFoundState, setNotFoundState] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    const [docRes, jenisRes] = await Promise.all([
      fetch(`/api/dokumen/${encodeURIComponent(dokumenId)}`),
      fetch("/api/jenis-dokumen"),
    ]);

    const [docJson, jenisJson] = await Promise.all([
      docRes.json(),
      jenisRes.json(),
    ]);

    if (docRes.status === 404 || docRes.status === 400) {
      return {
        notFound: true as const,
        message: docJson?.error?.message ?? "Dokumen tidak ditemukan",
      };
    }

    if (!docRes.ok || !docJson.success) {
      throw new Error(docJson?.error?.message ?? "Gagal mengambil detail dokumen");
    }

    if (!jenisRes.ok || !jenisJson.success) {
      throw new Error(jenisJson?.error?.message ?? "Gagal mengambil daftar jenis");
    }

    return {
      notFound: false as const,
      dokumen: docJson.data as DokumenItem,
      jenis: jenisJson.data as JenisDokumenItem[],
    };
  }, [dokumenId]);

  useEffect(() => {
    let active = true;
    loadDetail()
      .then((result) => {
        if (!active) return;
        if (result.notFound) {
          setNotFoundState(true);
          setItem(null);
          setError(result.message);
          return;
        }
        setNotFoundState(false);
        setItem(result.dokumen);
        setJenisList(result.jenis);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setNotFoundState(false);
        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat memuat detail dokumen"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadDetail, reloadTick]);

  function handleRetry() {
    setLoading(true);
    setError(null);
    setNotFoundState(false);
    setReloadTick((t) => t + 1);
  }

  async function handleConfirmDelete() {
    if (!item) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/dokumen/${item.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setDeleteError(json?.error?.message ?? "Gagal menghapus dokumen.");
        return;
      }
      router.push("/?pesan=dihapus");
    } catch {
      setDeleteError("Tidak dapat menghubungi server saat menghapus dokumen.");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <section className="py-6 sm:py-8">
        <div className="max-w-[920px] mx-auto px-4 sm:px-8 flex flex-col gap-7">
          <div className="flex items-center justify-between min-h-[44px]">
            <span className="text-[14px] text-slate">Kembali ke Dashboard</span>
            <span className="text-[12px] text-slate tabular-nums">
              ID Dokumen #{dokumenId}
            </span>
          </div>
          <div
            role="status"
            className="rounded-[24px] sm:rounded-[28px] bg-studio-mist p-5 sm:p-8 min-h-[240px] flex items-center text-[15px] text-slate"
          >
            Memuat detail dokumen...
          </div>
          <div
            aria-hidden="true"
            className="rounded-[24px] sm:rounded-[28px] bg-studio-mist p-5 sm:p-8 min-h-[380px]"
          />
        </div>
      </section>
    );
  }

  if (notFoundState || !item) {
    return (
      <section className="py-6 sm:py-8">
        <div className="max-w-[920px] mx-auto px-4 sm:px-8 flex flex-col gap-5">
          <Link
            href="/"
            className="min-h-[44px] w-fit inline-flex items-center text-[14px] text-apple-blue hover:underline"
          >
            Kembali ke Dashboard
          </Link>

          <div
            role="alert"
            className="rounded-[24px] bg-studio-mist p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-[24px] font-semibold text-ink">
                {notFoundState
                  ? "Dokumen Tidak Ditemukan"
                  : "Gagal Memuat Detail Dokumen"}
              </h1>
              <p className="mt-1.5 text-[14px] text-launch-orange">
                {error ?? "Data dokumen tidak tersedia."}
              </p>
            </div>

            {notFoundState ? (
              <Link
                href="/"
                className="min-h-[44px] px-6 rounded-full bg-pricing-blue text-gallery-white text-[14px] font-medium w-fit inline-flex items-center"
              >
                Kembali ke Daftar
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleRetry}
                className="min-h-[44px] px-6 rounded-full bg-pricing-blue text-gallery-white text-[14px] font-medium w-fit"
              >
                Coba Muat Ulang
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-6 sm:py-8">
      <div className="max-w-[920px] mx-auto px-4 sm:px-8 flex flex-col gap-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="min-h-[44px] w-fit inline-flex items-center text-[14px] font-normal text-apple-blue hover:underline"
          >
            Kembali ke Dashboard
          </Link>
          <span className="text-[12px] tracking-[-0.12px] text-slate tabular-nums">
            ID Dokumen #{item.id}
          </span>
        </div>

        {savedNotice ? (
          <div
            role="status"
            className="rounded-[20px] bg-studio-mist px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[14px] text-ink"
          >
            <span>{savedNotice}</span>
            <Link
              href="/"
              className="min-h-[44px] inline-flex items-center text-[14px] font-medium text-apple-blue hover:underline"
            >
              Lihat di Dashboard
            </Link>
          </div>
        ) : null}

        <AnimatedCard>
          <article className="rounded-[24px] sm:rounded-[28px] bg-studio-mist p-5 sm:p-8 flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-hairline-silver">
              <div>
                <h1 className="font-[family-name:var(--font-display)] text-[26px] sm:text-[34px] leading-[1.15] tracking-[-0.6px] font-semibold text-ink">
                  {item.nama_dokumen}
                </h1>
                <p className="mt-1.5 text-[14px] text-slate tabular-nums break-all">
                  Nomor: {item.nomor_dokumen}
                </p>
              </div>
              <StatusLabel status={item.status} sisaHari={item.sisa_hari} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="rounded-[18px] bg-gallery-white p-4">
                <span className="block text-[12px] text-slate">Jenis</span>
                <div className="mt-1">
                  <JenisLabel item={item} />
                </div>
              </div>

              <div className="rounded-[18px] bg-gallery-white p-4">
                <span className="block text-[12px] text-slate">
                  Tanggal Terbit
                </span>
                <span className="mt-1 block text-[15px] font-medium text-ink">
                  {formatTanggalIndonesia(item.tanggal_terbit)}
                </span>
              </div>

              <div className="rounded-[18px] bg-gallery-white p-4">
                <span className="block text-[12px] text-slate">
                  Tanggal Habis
                </span>
                <span className="mt-1 block text-[15px] font-medium text-ink">
                  {item.tanggal_habis
                    ? formatTanggalIndonesia(item.tanggal_habis)
                    : "Seumur Hidup"}
                </span>
              </div>

              <div className="rounded-[18px] bg-gallery-white p-4">
                <span className="block text-[12px] text-slate">Sisa Hari</span>
                <span className="mt-1 block text-[15px] font-semibold text-ink tabular-nums">
                  {formatSisaHariLabel(item.sisa_hari)}
                </span>
              </div>
            </div>
          </article>
        </AnimatedCard>

        <AnimatedCard index={1}>
          <DokumenForm
            key={`detail-edit-${item.id}-${item.tanggal_habis ?? "null"}-${item.nama_dokumen}`}
            jenisList={jenisList}
            editingItem={item}
            cancelHref="/"
            onSuccess={(updated) => {
              setItem(updated);
              setSavedNotice(
                "Perubahan dokumen berhasil disimpan dan sisa hari sudah dihitung ulang."
              );
            }}
          />
        </AnimatedCard>

        <AnimatedCard index={2}>
          <section
            aria-labelledby="hapus-dokumen-heading"
            className="rounded-[24px] bg-gallery-white border border-hairline-silver p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <h2
                id="hapus-dokumen-heading"
                className="text-[16px] font-semibold text-ink"
              >
                Hapus Catatan Dokumen
              </h2>
              <p className="mt-1 text-[14px] text-slate">
                Catatan dokumen ini akan dihapus permanen dari PostgreSQL.
              </p>
              {deleteError ? (
                <p role="alert" className="mt-2 text-[14px] text-launch-orange">
                  {deleteError}
                </p>
              ) : null}
            </div>

            {confirmDelete ? (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="min-h-[44px] px-5 rounded-full bg-ink text-gallery-white text-[14px] font-medium disabled:opacity-60"
                >
                  {deleting ? "Menghapus..." : "Yakin Hapus Permanen"}
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[44px] px-4 rounded-full border border-steel text-[14px] text-ink hover:border-ink"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="min-h-[44px] px-5 rounded-full border border-steel text-[14px] font-medium text-ink hover:border-ink w-fit"
              >
                Hapus Dokumen
              </button>
            )}
          </section>
        </AnimatedCard>
      </div>
    </section>
  );
}
