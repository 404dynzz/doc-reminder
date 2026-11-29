"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { JenisDokumenItem } from "@/lib/format-ui";
import { AnimatedCard } from "./AnimatedCard";
import { JenisCustomForm } from "./JenisCustomForm";

function formatAturanMasaBerlaku(jenis: JenisDokumenItem): string {
  if (jenis.is_seumur_hidup) {
    return "Seumur hidup (tanggal habis kosong)";
  }
  if (jenis.is_bawaan && jenis.nama.toUpperCase() === "PASPOR") {
    return "5 atau 10 tahun (dipilih saat tambah dokumen)";
  }
  if (jenis.masa_berlaku_tahun !== null) {
    return `${jenis.masa_berlaku_tahun} tahun`;
  }
  return "Sesuai aturan jenis";
}

export function JenisDokumenManager() {
  const [jenisList, setJenisList] = useState<JenisDokumenItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [createdBanner, setCreatedBanner] = useState<string | null>(null);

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
            : "Terjadi kesalahan saat mengambil daftar jenis"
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

  function handleCreated(created: JenisDokumenItem) {
    setJenisList((prev) => [...prev, created]);
    setCreatedBanner(
      `Jenis "${created.nama}" berhasil ditambahkan dan siap dipilih saat menambah dokumen.`
    );
  }

  return (
    <section className="py-6 sm:py-8">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Link
            href="/"
            className="min-h-[44px] w-fit inline-flex items-center text-[14px] font-normal text-apple-blue hover:underline"
          >
            Kembali ke Dashboard
          </Link>
          <h1 className="font-[family-name:var(--font-display)] text-[28px] sm:text-[36px] leading-[1.12] tracking-[-0.6px] font-semibold text-ink">
            Kelola Jenis Dokumen
          </h1>
          <p className="text-[15px] tracking-[-0.224px] text-slate max-w-2xl">
            Empat jenis bawaan memiliki subclass OOP khusus, sedangkan kategori tambahan memakai class DokumenUmum.
          </p>
        </div>

        {createdBanner ? (
          <div
            role="status"
            className="rounded-[20px] bg-studio-mist px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[14px] text-ink"
          >
            <span>{createdBanner}</span>
            <Link
              href="/dokumen/tambah"
              className="min-h-[44px] inline-flex items-center text-[14px] font-medium text-apple-blue hover:underline"
            >
              Tambah Dokumen dengan Jenis Ini
            </Link>
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <h2 className="font-[family-name:var(--font-display)] text-[20px] sm:text-[22px] font-semibold text-ink">
              Daftar Kategori Terdaftar
            </h2>

            {loading ? (
              <div
                role="status"
                className="rounded-[24px] bg-studio-mist p-7 text-[15px] text-slate"
              >
                Memuat daftar jenis dokumen...
              </div>
            ) : error ? (
              <div
                role="alert"
                className="rounded-[24px] bg-studio-mist p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="text-[16px] font-semibold text-ink">
                    Gagal memuat daftar jenis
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
              <div className="rounded-[24px] bg-studio-mist p-6 text-[15px] text-slate">
                Belum ada jenis dokumen terdaftar. Tambahkan kategori baru di formulir samping.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {jenisList.map((jenis, idx) => (
                  <AnimatedCard key={jenis.id} index={idx} enableHover>
                    <article className="h-full rounded-[22px] bg-studio-mist p-5 flex flex-col justify-between gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[16px] font-semibold text-ink">
                          {jenis.nama}
                        </h3>
                        <span
                          className={`text-[12px] font-medium px-2.5 py-1 rounded-full ${
                            jenis.is_bawaan
                              ? "bg-gallery-white text-ink border border-hairline-silver"
                              : "bg-ink text-gallery-white"
                          }`}
                        >
                          {jenis.is_bawaan ? "Bawaan" : "Custom"}
                        </span>
                      </div>
                      <p className="text-[13px] text-slate">
                        {formatAturanMasaBerlaku(jenis)}
                      </p>
                    </article>
                  </AnimatedCard>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <AnimatedCard index={1}>
              <JenisCustomForm onSuccess={handleCreated} />
            </AnimatedCard>
          </div>
        </div>
      </div>
    </section>
  );
}
