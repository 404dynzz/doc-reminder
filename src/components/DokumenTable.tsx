"use client";

import { useState } from "react";
import Link from "next/link";
import {
  formatSisaHariLabel,
  formatTanggalIndonesia,
  type DokumenItem,
  type PaginationMetaData,
} from "@/lib/format-ui";
import { AnimatedCard } from "./AnimatedCard";
import { JenisLabel, StatusLabel } from "./DokumenBadges";

interface DokumenTableProps {
  items: DokumenItem[];
  meta: PaginationMetaData;
  loading: boolean;
  error: string | null;
  hasActiveFilter: boolean;
  onRetry: () => void;
  onResetFilters: () => void;
  onDelete: (id: number) => Promise<void>;
  onPageChange: (nextPage: number) => void;
}

interface RowActionsProps {
  itemId: number;
  isConfirming: boolean;
  isDeleting: boolean;
  compact?: boolean;
  onStartDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
}

function RowActions({
  itemId,
  isConfirming,
  isDeleting,
  compact = false,
  onStartDelete,
  onCancelDelete,
  onConfirmDelete,
}: RowActionsProps) {
  if (isConfirming) {
    return (
      <div className="inline-flex items-center gap-3">
        <button
          type="button"
          disabled={isDeleting}
          onClick={onConfirmDelete}
          className="min-h-[44px] px-4 rounded-full bg-ink text-gallery-white text-[13px] font-medium disabled:opacity-60"
        >
          {isDeleting ? "Menghapus..." : "Yakin Hapus"}
        </button>
        <button
          type="button"
          disabled={isDeleting}
          onClick={onCancelDelete}
          className="min-h-[44px] px-2 text-[14px] font-normal text-apple-blue hover:underline"
        >
          Batal
        </button>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center ${compact ? "gap-4" : "gap-5"}`}>
      <Link
        href={`/dokumen/${itemId}`}
        className="min-h-[44px] px-1 inline-flex items-center text-[14px] font-medium text-apple-blue hover:underline"
      >
        Detail & Ubah
      </Link>
      <button
        type="button"
        onClick={onStartDelete}
        className="min-h-[44px] px-1 text-[14px] font-normal text-ink hover:underline"
      >
        Hapus
      </button>
    </div>
  );
}

export function DokumenTable({
  items,
  meta,
  loading,
  error,
  hasActiveFilter,
  onRetry,
  onResetFilters,
  onDelete,
  onPageChange,
}: DokumenTableProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function handleConfirmDelete(id: number) {
    setDeletingId(id);
    try {
      await onDelete(id);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div
        role="status"
        className="rounded-[24px] bg-studio-mist py-10 px-6 text-[15px] text-slate"
      >
        Memuat daftar dokumen dari database...
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-[24px] bg-studio-mist p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex flex-col gap-1">
          <p className="text-[16px] font-semibold text-ink">
            Gagal memuat data dokumen
          </p>
          <p className="text-[14px] text-launch-orange">{error}</p>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[44px] px-6 rounded-full bg-pricing-blue text-gallery-white text-[14px] font-medium w-fit"
        >
          Coba Muat Ulang
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-[24px] bg-studio-mist p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-[17px] font-medium tracking-[-0.374px] text-ink">
            {hasActiveFilter
              ? "Tidak ada dokumen yang cocok dengan pencarian atau filter saat ini."
              : "Belum ada dokumen yang tercatat."}
          </p>
          <p className="text-[14px] text-slate">
            {hasActiveFilter
              ? "Ubah kata kunci pencarian atau reset filter untuk melihat semua dokumen."
              : "Tambahkan KTP, SIM, STNK, Paspor, atau dokumen custom pertama Anda."}
          </p>
        </div>
        {hasActiveFilter ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="min-h-[44px] px-6 rounded-full border border-steel text-[14px] font-normal text-ink hover:border-ink w-fit"
          >
            Reset Filter
          </button>
        ) : (
          <Link
            href="/dokumen/tambah"
            className="min-h-[44px] px-7 rounded-full bg-pricing-blue text-gallery-white text-[14px] font-medium w-fit inline-flex items-center"
          >
            Tambah Dokumen Pertama
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Laptop/desktop table (>= 1024px) */}
      <div className="hidden lg:block rounded-[28px] bg-studio-mist p-6 overflow-x-auto">
        <div className="rounded-[20px] bg-gallery-white overflow-hidden">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-hairline-silver">
                <th className="py-4 pl-6 pr-4 text-[12px] font-semibold tracking-[-0.12px] text-slate">
                  Nama Dokumen
                </th>
                <th className="py-4 pr-4 text-[12px] font-semibold tracking-[-0.12px] text-slate">
                  Jenis
                </th>
                <th className="py-4 pr-4 text-[12px] font-semibold tracking-[-0.12px] text-slate">
                  Nomor
                </th>
                <th className="py-4 pr-4 text-[12px] font-semibold tracking-[-0.12px] text-slate">
                  Terbit
                </th>
                <th className="py-4 pr-4 text-[12px] font-semibold tracking-[-0.12px] text-slate">
                  Habis
                </th>
                <th className="py-4 pr-4 text-[12px] font-semibold tracking-[-0.12px] text-slate">
                  Sisa Hari
                </th>
                <th className="py-4 pr-4 text-[12px] font-semibold tracking-[-0.12px] text-slate">
                  Status
                </th>
                <th className="py-4 pl-4 pr-6 text-right text-[12px] font-semibold tracking-[-0.12px] text-slate">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const isLast = idx === items.length - 1;

                return (
                  <tr
                    key={item.id}
                    className={`bg-gallery-white hover:bg-paper-frost transition-colors ${
                      isLast ? "" : "border-b border-hairline-silver"
                    }`}
                  >
                    <td className="py-4 pl-6 pr-4 text-[15px] font-medium tracking-[-0.224px] text-ink">
                      <Link
                        href={`/dokumen/${item.id}`}
                        className="hover:text-apple-blue transition-colors"
                      >
                        {item.nama_dokumen}
                      </Link>
                    </td>
                    <td className="py-4 pr-4 align-middle">
                      <JenisLabel item={item} />
                    </td>
                    <td className="py-4 pr-4 text-[14px] text-slate whitespace-nowrap tabular-nums">
                      {item.nomor_dokumen}
                    </td>
                    <td className="py-4 pr-4 text-[14px] text-slate whitespace-nowrap">
                      {formatTanggalIndonesia(item.tanggal_terbit)}
                    </td>
                    <td className="py-4 pr-4 text-[14px] text-ink whitespace-nowrap">
                      {item.tanggal_habis
                        ? formatTanggalIndonesia(item.tanggal_habis)
                        : "Seumur Hidup"}
                    </td>
                    <td className="py-4 pr-4 text-[14px] font-medium text-ink whitespace-nowrap tabular-nums">
                      {formatSisaHariLabel(item.sisa_hari)}
                    </td>
                    <td className="py-4 pr-4 align-middle">
                      <StatusLabel status={item.status} sisaHari={item.sisa_hari} />
                    </td>
                    <td className="py-4 pl-4 pr-6 text-right whitespace-nowrap">
                      <RowActions
                        itemId={item.id}
                        isConfirming={confirmDeleteId === item.id}
                        isDeleting={deletingId === item.id}
                        onStartDelete={() => setConfirmDeleteId(item.id)}
                        onCancelDelete={() => setConfirmDeleteId(null)}
                        onConfirmDelete={() => handleConfirmDelete(item.id)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile (1 col) & tablet/split-laptop (2 col) stacked cards (< 1024px) */}
      <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item, idx) => (
          <AnimatedCard key={item.id} index={idx}>
            <article className="h-full rounded-[24px] bg-studio-mist p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1 min-w-0">
                    <h3 className="text-[17px] leading-[1.35] font-semibold tracking-[-0.224px] text-ink">
                      <Link
                        href={`/dokumen/${item.id}`}
                        className="hover:text-apple-blue transition-colors"
                      >
                        {item.nama_dokumen}
                      </Link>
                    </h3>
                    <p className="text-[13px] text-slate break-all tabular-nums">
                      {item.nomor_dokumen}
                    </p>
                  </div>
                  <StatusLabel status={item.status} sisaHari={item.sisa_hari} />
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-[18px] bg-gallery-white p-4 text-[14px]">
                  <div>
                    <span className="block text-[12px] text-slate">Jenis</span>
                    <JenisLabel item={item} />
                  </div>
                  <div>
                    <span className="block text-[12px] text-slate">
                      Sisa Hari
                    </span>
                    <span className="font-medium text-ink tabular-nums">
                      {formatSisaHariLabel(item.sisa_hari)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[12px] text-slate">Terbit</span>
                    <span className="text-ink">
                      {formatTanggalIndonesia(item.tanggal_terbit)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[12px] text-slate">Habis</span>
                    <span className="text-ink">
                      {item.tanggal_habis
                        ? formatTanggalIndonesia(item.tanggal_habis)
                        : "Seumur Hidup"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-1 border-t border-hairline-silver/70">
                <RowActions
                  itemId={item.id}
                  isConfirming={confirmDeleteId === item.id}
                  isDeleting={deletingId === item.id}
                  compact
                  onStartDelete={() => setConfirmDeleteId(item.id)}
                  onCancelDelete={() => setConfirmDeleteId(null)}
                  onConfirmDelete={() => handleConfirmDelete(item.id)}
                />
              </div>
            </article>
          </AnimatedCard>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <p className="text-[14px] tracking-[-0.224px] text-slate">
          Menampilkan {items.length} dari {meta.total} dokumen (Halaman{" "}
          {meta.page} dari {meta.total_pages})
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={meta.page <= 1}
            onClick={() => onPageChange(meta.page - 1)}
            className="min-h-[44px] px-5 rounded-full border border-steel text-[13px] text-ink hover:border-ink disabled:bg-control-gray disabled:text-slate disabled:border-hairline-silver transition-colors"
          >
            Sebelumnya
          </button>
          <button
            type="button"
            disabled={meta.page >= meta.total_pages}
            onClick={() => onPageChange(meta.page + 1)}
            className="min-h-[44px] px-5 rounded-full border border-steel text-[13px] text-ink hover:border-ink disabled:bg-control-gray disabled:text-slate disabled:border-hairline-silver transition-colors"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>
  );
}
