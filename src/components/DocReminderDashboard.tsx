"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  DokumenItem,
  JenisDokumenItem,
  PaginationMetaData,
  RingkasanData,
} from "@/lib/format-ui";
import { RingkasanRail } from "./RingkasanRail";
import { DokumenForm } from "./DokumenForm";
import { JenisCustomForm } from "./JenisCustomForm";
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

export function DocReminderDashboard() {
  const [items, setItems] = useState<DokumenItem[]>([]);
  const [meta, setMeta] = useState<PaginationMetaData>(DEFAULT_META);
  const [ringkasan, setRingkasan] = useState<RingkasanData>(EMPTY_RINGKASAN);
  const [jenisList, setJenisList] = useState<JenisDokumenItem[]>([]);

  const [loadingDocs, setLoadingDocs] = useState(true);
  const [loadingRingkasan, setLoadingRingkasan] = useState(true);
  const [docsError, setDocsError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [jenisFilter, setJenisFilter] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const [page, setPage] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);

  const [activePanel, setActivePanel] = useState<"none" | "dokumen" | "jenis">(
    "none"
  );
  const [editingItem, setEditingItem] = useState<DokumenItem | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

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

  const loadRingkasanAndJenis = useCallback(async () => {
    const [ringkasanRes, jenisRes] = await Promise.all([
      fetch("/api/dokumen/ringkasan"),
      fetch("/api/jenis-dokumen"),
    ]);
    const [ringkasanJson, jenisJson] = await Promise.all([
      ringkasanRes.json(),
      jenisRes.json(),
    ]);

    return {
      ringkasan:
        ringkasanRes.ok && ringkasanJson.success
          ? (ringkasanJson.data as RingkasanData)
          : null,
      jenisList:
        jenisRes.ok && jenisJson.success
          ? (jenisJson.data as JenisDokumenItem[])
          : null,
    };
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
    loadRingkasanAndJenis()
      .then((result) => {
        if (!active) return;
        if (result.ringkasan) setRingkasan(result.ringkasan);
        if (result.jenisList) setJenisList(result.jenisList);
      })
      .finally(() => {
        if (active) setLoadingRingkasan(false);
      });
    return () => {
      active = false;
    };
  }, [loadRingkasanAndJenis, refreshTick]);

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

  function handleOpenCreateDokumen() {
    setEditingItem(null);
    setBannerMessage(null);
    setActivePanel("dokumen");
  }

  function handleOpenEditDokumen(item: DokumenItem) {
    setEditingItem(item);
    setBannerMessage(null);
    setActivePanel("dokumen");
  }

  function handleOpenJenisBaru() {
    setEditingItem(null);
    setBannerMessage(null);
    setActivePanel("jenis");
  }

  function handleDokumenSaved() {
    const wasEditing = Boolean(editingItem);
    setActivePanel("none");
    setEditingItem(null);
    setBannerMessage(
      wasEditing
        ? "Perubahan dokumen berhasil disimpan."
        : "Dokumen baru berhasil ditambahkan."
    );
    refreshAll();
  }

  function handleJenisSaved(created: JenisDokumenItem) {
    setActivePanel("none");
    setBannerMessage(`Jenis dokumen "${created.nama}" berhasil ditambahkan.`);
    refreshAll();
  }

  async function handleDeleteDokumen(id: number) {
    const res = await fetch(`/api/dokumen/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok || !json.success) {
      setDocsError(json?.error?.message ?? "Gagal menghapus dokumen.");
      return;
    }
    setBannerMessage("Dokumen berhasil dihapus.");
    refreshAll();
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
    <div className="min-h-screen flex flex-col bg-gallery-white text-ink">
      {/* Product Local Navigation */}
      <header className="border-b border-hairline-silver bg-gallery-white">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 min-h-[64px] py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-[family-name:var(--font-display)] text-[19px] leading-[1.21] tracking-[0.228px] font-semibold text-ink">
              DocReminder
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleOpenJenisBaru}
              className="min-h-[44px] px-5 rounded-full bg-transparent text-ink text-[13px] font-normal border border-steel hover:border-ink transition-colors"
            >
              + Jenis Baru
            </button>
            <button
              type="button"
              onClick={handleOpenCreateDokumen}
              className="min-h-[44px] px-6 rounded-full bg-pricing-blue text-gallery-white text-[13px] leading-[1.33] tracking-[-0.12px] font-medium hover:opacity-95 transition-opacity"
            >
              + Tambah Dokumen
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Product Stage (Gallery White) */}
        <section className="bg-gallery-white py-10 sm:py-14">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
            <p className="font-[family-name:var(--font-display)] text-[19px] sm:text-[21px] leading-[1.1] tracking-[0.231px] font-semibold text-ink">
              Pengingat Masa Berlaku Dokumen
            </p>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-[36px] sm:text-[52px] lg:text-[64px] leading-[1.05] tracking-[-1.2px] font-semibold text-ink max-w-4xl">
              KTP, SIM, STNK, dan Paspor terpantau sebelum habis.
            </h1>
            <p className="mt-4 text-[17px] leading-[1.47] tracking-[-0.374px] text-slate max-w-2xl">
              Catat dokumen pribadi dalam satu daftar lokal tanpa login. Sistem menghitung tanggal habis, sisa hari, dan status secara otomatis.
            </p>
          </div>
        </section>

        {/* Highlights Stage: 5 Statistik (Studio Mist #f5f5f7) */}
        <RingkasanRail
          ringkasan={ringkasan}
          loading={loadingRingkasan}
          activeStatus={statusFilter}
          onSelectStatus={(nextStatus) => {
            setStatusFilter(nextStatus);
            setPage(1);
          }}
        />

        {/* Workspace & Daftar Dokumen (Gallery White) */}
        <section
          aria-labelledby="daftar-dokumen-heading"
          className="bg-gallery-white py-12 sm:py-16"
        >
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex flex-col gap-8">
            {bannerMessage ? (
              <div
                role="status"
                className="rounded-[20px] bg-studio-mist px-6 py-4 flex items-center justify-between gap-4 text-[14px] text-ink"
              >
                <span>{bannerMessage}</span>
                <button
                  type="button"
                  onClick={() => setBannerMessage(null)}
                  className="min-h-[44px] px-2 text-[14px] font-normal text-apple-blue hover:underline"
                >
                  Tutup
                </button>
              </div>
            ) : null}

            {activePanel === "dokumen" ? (
              <DokumenForm
                key={editingItem ? `edit-${editingItem.id}` : "create"}
                jenisList={jenisList}
                editingItem={editingItem}
                onSuccess={handleDokumenSaved}
                onCancel={() => {
                  setActivePanel("none");
                  setEditingItem(null);
                }}
              />
            ) : null}

            {activePanel === "jenis" ? (
              <JenisCustomForm
                onSuccess={handleJenisSaved}
                onCancel={() => setActivePanel("none")}
              />
            ) : null}

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2
                  id="daftar-dokumen-heading"
                  className="font-[family-name:var(--font-display)] text-[28px] sm:text-[36px] leading-[1.08] tracking-[-0.5px] font-semibold text-ink"
                >
                  Daftar Dokumen
                </h2>
                <p className="mt-1 text-[15px] tracking-[-0.224px] text-slate">
                  Cari berdasarkan nama atau nomor dokumen, lalu saring menurut status atau jenis.
                </p>
              </div>
              {hasActiveFilter ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="min-h-[44px] w-fit inline-flex items-center text-[14px] font-normal text-apple-blue hover:underline"
                >
                  Reset semua filter
                </button>
              ) : null}
            </div>

            {/* Search & filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="search-dokumen"
                  className="text-[12px] font-medium tracking-[-0.12px] text-slate pl-2"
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
                  placeholder="Cari nama atau nomor dokumen..."
                  className="w-full min-h-[44px] bg-gallery-white rounded-[980px] px-5 text-[14px] text-ink border border-steel placeholder:text-slate focus:border-pricing-blue"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="filter-status"
                  className="text-[12px] font-medium tracking-[-0.12px] text-slate pl-2"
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
                  className="w-full min-h-[44px] bg-gallery-white rounded-[980px] px-5 text-[14px] text-ink border border-steel focus:border-pricing-blue"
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
                  className="text-[12px] font-medium tracking-[-0.12px] text-slate pl-2"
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
                  className="w-full min-h-[44px] bg-gallery-white rounded-[980px] px-5 text-[14px] text-ink border border-steel focus:border-pricing-blue"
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
                  className="text-[12px] font-medium tracking-[-0.12px] text-slate pl-2"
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
                  className="w-full min-h-[44px] bg-gallery-white rounded-[980px] px-5 text-[14px] text-ink border border-steel focus:border-pricing-blue"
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
              onOpenCreate={handleOpenCreateDokumen}
              onEdit={handleOpenEditDokumen}
              onDelete={handleDeleteDokumen}
              onPageChange={(nextPage) => setPage(nextPage)}
            />
          </div>
        </section>
      </main>

      <footer className="border-t border-hairline-silver bg-studio-mist">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] tracking-[-0.12px] text-slate">
          <span>DocReminder: Pengingat Masa Berlaku Dokumen Pribadi</span>
          <span>Data demo lokal (fiktif, tanpa login)</span>
        </div>
      </footer>
    </div>
  );
}
