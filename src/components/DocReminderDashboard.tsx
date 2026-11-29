"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type {
  DokumenItem,
  PaginationMetaData,
  RingkasanData,
} from "@/lib/format-ui";
import { RingkasanRail } from "./RingkasanRail";
import { DokumenTable } from "./DokumenTable";

const EMPTY_RINGKASAN: RingkasanData = {
  total: 0,
  aktif: 0,
  segera_habis: 0,
  kedaluwarsa: 0,
  seumur_hidup: 0,
};

const DEFAULT_META: PaginationMetaData = {
  total: 0,
  page: 1,
  limit: 10,
  total_pages: 1,
};

const NOTICE_MESSAGES: Record<string, string> = {
  ditambah: "Dokumen baru berhasil ditambahkan.",
  dihapus: "Dokumen berhasil dihapus.",
};

export function DocReminderDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const noticeKey = searchParams.get("pesan") ?? "";

  const [items, setItems] = useState<DokumenItem[]>([]);
  const [meta, setMeta] = useState<PaginationMetaData>(DEFAULT_META);
  const [ringkasan, setRingkasan] = useState<RingkasanData>(EMPTY_RINGKASAN);

  const [loadingDocs, setLoadingDocs] = useState(true);
  const [loadingRingkasan, setLoadingRingkasan] = useState(true);
  const [docsError, setDocsError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [jenisFilter, setJenisFilter] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const [page, setPage] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);
  const [localBanner, setLocalBanner] = useState<string | null>(null);

  const activeBanner = localBanner ?? NOTICE_MESSAGES[noticeKey] ?? null;

  const loadDokumen = useCallback(async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (statusFilter) params.set("status", statusFilter);
    if (jenisFilter) params.set("jenis", jenisFilter);
    if (sortOrder) params.set("sort", sortOrder);
    params.set("page", String(page));
    params.set("limit", "10");

    const res = await fetch(`/api/dokumen?${params.toString()}`);
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json?.error?.message ?? "Gagal mengambil daftar dokumen");
    }
    return {
      data: json.data as DokumenItem[],
      meta: (json.meta as PaginationMetaData) ?? DEFAULT_META,
    };
  }, [search, statusFilter, jenisFilter, sortOrder, page]);

  const loadRingkasan = useCallback(async () => {
    const res = await fetch("/api/dokumen/ringkasan");
    const json = await res.json();
    return res.ok && json.success ? (json.data as RingkasanData) : null;
  }, []);

  useEffect(() => {
    let active = true;
    loadDokumen()
      .then((result) => {
        if (!active) return;
        setItems(result.data);
        setMeta(result.meta);
        setDocsError(null);
      })
      .catch((err) => {
        if (!active) return;
        setDocsError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat memuat dokumen"
        );
      })
      .finally(() => {
        if (active) setLoadingDocs(false);
      });
    return () => {
      active = false;
    };
  }, [loadDokumen, refreshTick]);

  useEffect(() => {
    let active = true;
    loadRingkasan()
      .then((result) => {
        if (!active || !result) return;
        setRingkasan(result);
      })
      .finally(() => {
        if (active) setLoadingRingkasan(false);
      });
    return () => {
      active = false;
    };
  }, [loadRingkasan, refreshTick]);

  function triggerReloadDocs() {
    setLoadingDocs(true);
    setDocsError(null);
    setRefreshTick((t) => t + 1);
  }

  function refreshAll() {
    setLoadingDocs(true);
    setLoadingRingkasan(true);
    setDocsError(null);
    setRefreshTick((t) => t + 1);
  }

  async function handleDeleteDokumen(id: number) {
    const res = await fetch(`/api/dokumen/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok || !json.success) {
      setDocsError(json?.error?.message ?? "Gagal menghapus dokumen.");
      return;
    }
    setLocalBanner("Dokumen berhasil dihapus.");
    refreshAll();
  }

  function handleDismissBanner() {
    setLocalBanner(null);
    if (noticeKey) {
      router.replace("/", { scroll: false });
    }
  }

  function handleResetFilters() {
    setSearch("");
    setStatusFilter("");
    setJenisFilter("");
    setSortOrder("");
    setPage(1);
  }

  const hasActiveFilter = Boolean(
    search.trim() || statusFilter || jenisFilter || sortOrder
  );

  return (
    <>
      <section className="bg-paper border-b border-hairline-silver py-6 sm:py-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
          <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-accent-ink mb-2">
            Dashboard Pengingat Dokumen
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-[28px] sm:text-[38px] leading-[1.08] tracking-[-0.04em] font-semibold text-ink">
            Pantau Masa Berlaku Dokumen
          </h1>
          <p className="mt-2 text-[14px] sm:text-[15px] leading-[1.5] text-slate max-w-2xl">
            Ringkasan KTP, SIM, STNK, Paspor, serta kategori custom dalam satu tempat dengan hitungan sisa hari otomatis.
          </p>
        </div>
      </section>

      <RingkasanRail
        ringkasan={ringkasan}
        loading={loadingRingkasan}
        activeStatus={statusFilter}
        onSelectStatus={(nextStatus) => {
          setStatusFilter(nextStatus);
          setPage(1);
        }}
      />

      <section
        id="daftar-dokumen-heading-section"
        aria-labelledby="daftar-dokumen-heading"
        className="bg-paper py-8 sm:py-10 scroll-mt-20"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 flex flex-col gap-6">
          {activeBanner ? (
            <div
              role="status"
              className="rounded-[20px] bg-paper-card border border-[rgba(11,11,11,0.18)] px-5 py-3.5 flex items-center justify-between gap-4 text-[14px] text-ink"
            >
              <span>{activeBanner}</span>
              <button
                type="button"
                onClick={handleDismissBanner}
                className="min-h-[44px] px-2 text-[14px] font-medium text-accent-ink hover:underline"
              >
                Tutup
              </button>
            </div>
          ) : null}

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2
                id="daftar-dokumen-heading"
                className="font-[family-name:var(--font-display)] text-[22px] sm:text-[28px] leading-[1.12] tracking-[-0.03em] font-semibold text-ink scroll-mt-20"
              >
                Daftar Dokumen
              </h2>
              <p className="mt-1 text-[14px] text-slate">
                Cari nama atau nomor dokumen, lalu saring menurut status atau jenis.
              </p>
            </div>
            {hasActiveFilter ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="min-h-[44px] w-fit inline-flex items-center text-[14px] font-medium text-accent-ink hover:underline"
              >
                Reset semua filter
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="search-dokumen"
                className="text-[11px] uppercase tracking-[0.12em] font-semibold text-slate pl-2"
              >
                Pencarian
              </label>
              <input
                id="search-dokumen"
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari nama atau nomor..."
                className="w-full min-h-[44px] bg-paper-card rounded-[980px] px-5 text-[14px] text-ink border border-steel placeholder:text-slate focus:border-ink"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="filter-status"
                className="text-[11px] uppercase tracking-[0.12em] font-semibold text-slate pl-2"
              >
                Filter Status
              </label>
              <select
                id="filter-status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full min-h-[44px] bg-paper-card rounded-[980px] px-5 text-[14px] text-ink border border-steel focus:border-ink"
              >
                <option value="">Semua Status</option>
                <option value="aktif">Aktif</option>
                <option value="segera-habis">Segera Habis</option>
                <option value="kedaluwarsa">Kedaluwarsa</option>
                <option value="seumur-hidup">Seumur Hidup</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="filter-jenis"
                className="text-[11px] uppercase tracking-[0.12em] font-semibold text-slate pl-2"
              >
                Filter Jenis
              </label>
              <select
                id="filter-jenis"
                value={jenisFilter}
                onChange={(e) => {
                  setJenisFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full min-h-[44px] bg-paper-card rounded-[980px] px-5 text-[14px] text-ink border border-steel focus:border-ink"
              >
                <option value="">Semua Jenis</option>
                <option value="KTP">KTP</option>
                <option value="SIM">SIM</option>
                <option value="STNK">STNK</option>
                <option value="PASPOR">PASPOR</option>
                <option value="CUSTOM">CUSTOM</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="sort-dokumen"
                className="text-[11px] uppercase tracking-[0.12em] font-semibold text-slate pl-2"
              >
                Urutkan
              </label>
              <select
                id="sort-dokumen"
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value);
                  setPage(1);
                }}
                className="w-full min-h-[44px] bg-paper-card rounded-[980px] px-5 text-[14px] text-ink border border-steel focus:border-ink"
              >
                <option value="">Urutan Default</option>
                <option value="sisa_hari">Sisa Hari Terdekat</option>
                <option value="id:desc">Terbaru Ditambahkan</option>
              </select>
            </div>
          </div>

          <DokumenTable
            items={items}
            meta={meta}
            loading={loadingDocs}
            error={docsError}
            hasActiveFilter={hasActiveFilter}
            onRetry={triggerReloadDocs}
            onResetFilters={handleResetFilters}
            onDelete={handleDeleteDokumen}
            onPageChange={(nextPage) => setPage(nextPage)}
          />
        </div>
      </section>
    </>
  );
}
