"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { JenisDokumenItem } from "@/lib/format-ui";
import { AnimatedCard } from "./AnimatedCard";
import { DokumenForm } from "./DokumenForm";

export function TambahDokumenView() {
  const router = useRouter();
  const [jenisList, setJenisList] = useState<JenisDokumenItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const loadJenis = useCallback(async () => {
    const res = await fetch("/api/jenis-dokumen");
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json?.error?.message ?? "Gagal memuat daftar jenis dokumen");
    }
    return json.data as JenisDokumenItem[];
  }, []);

  useEffect(() => {
    let active = true;
    loadJenis()
      .then((list) => {
        if (!active) return;
        setJenisList(list);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat mengambil jenis dokumen"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadJenis, reloadTick]);

  function handleRetry() {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }

  return (
    <section className="py-6 sm:py-8">
      <div className="max-w-[920px] mx-auto px-4 sm:px-8 flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <Link
            href="/"
            className="min-h-[44px] w-fit inline-flex items-center text-[14px] font-normal text-apple-blue hover:underline"
          >
            Kembali ke Dashboard
          </Link>

          <div>
            <h1 className="font-[family-name:var(--font-display)] text-[28px] sm:text-[36px] leading-[1.12] tracking-[-0.6px] font-semibold text-ink">
              Tambah Dokumen Baru
            </h1>
            <p className="mt-2 text-[15px] tracking-[-0.224px] text-slate">
              Pilih jenis dokumen dan tanggal terbit. Jika ingin menambah kategori baru di luar jenis bawaan,{" "}
              <Link href="/jenis" className="text-apple-blue hover:underline">
                buka halaman Kelola Jenis
              </Link>
              .
            </p>
          </div>
        </div>

        {loading ? (
          <div
            role="status"
            className="rounded-[24px] sm:rounded-[28px] bg-studio-mist p-6 sm:p-8 min-h-[460px] text-[15px] text-slate"
          >
            Memuat pilihan jenis dokumen...
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-[24px] bg-studio-mist p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <p className="text-[16px] font-semibold text-ink">
                Gagal memuat jenis dokumen
              </p>
              <p className="mt-1 text-[14px] text-launch-orange">{error}</p>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="min-h-[44px] px-6 rounded-full bg-pricing-blue text-gallery-white text-[14px] font-medium w-fit"
            >
              Coba Muat Ulang
            </button>
          </div>
        ) : jenisList.length === 0 ? (
          <div className="rounded-[24px] bg-studio-mist p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-[15px] text-ink">
              Belum ada jenis dokumen yang tersedia di database.
            </p>
            <Link
              href="/jenis"
              className="min-h-[44px] px-6 rounded-full bg-pricing-blue text-gallery-white text-[14px] font-medium w-fit inline-flex items-center"
            >
              Buat Jenis Dokumen
            </Link>
          </div>
        ) : (
          <AnimatedCard>
            <DokumenForm
              jenisList={jenisList}
              editingItem={null}
              cancelHref="/"
              onSuccess={() => {
                router.push("/?pesan=ditambah");
              }}
            />
          </AnimatedCard>
        )}
      </div>
    </section>
  );
}
