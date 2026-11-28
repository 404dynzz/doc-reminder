"use client";

import type { RingkasanData } from "@/lib/format-ui";

interface RingkasanRailProps {
  ringkasan: RingkasanData;
  loading: boolean;
  activeStatus: string;
  onSelectStatus: (statusValue: string) => void;
}

const STAT_CARDS: ReadonlyArray<{
  key: keyof RingkasanData;
  label: string;
  caption: string;
  filterValue: string;
  isUrgent?: boolean;
}> = [
  {
    key: "total",
    label: "Total Dokumen",
    caption: "Semua catatan",
    filterValue: "",
  },
  {
    key: "aktif",
    label: "Aktif",
    caption: "Lebih dari 30 hari",
    filterValue: "aktif",
  },
  {
    key: "segera_habis",
    label: "Segera Habis",
    caption: "Rentang H-30 dan H-7",
    filterValue: "segera-habis",
    isUrgent: true,
  },
  {
    key: "kedaluwarsa",
    label: "Kedaluwarsa",
    caption: "Sudah melewati batas",
    filterValue: "kedaluwarsa",
  },
  {
    key: "seumur_hidup",
    label: "Seumur Hidup",
    caption: "Tanpa tanggal habis",
    filterValue: "seumur-hidup",
  },
];

export function RingkasanRail({
  ringkasan,
  loading,
  activeStatus,
  onSelectStatus,
}: RingkasanRailProps) {
  return (
    <section
      aria-labelledby="ringkasan-heading"
      className="bg-studio-mist py-10 sm:py-12"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <h2
              id="ringkasan-heading"
              className="font-[family-name:var(--font-display)] text-[28px] sm:text-[36px] leading-[1.08] tracking-[-0.5px] font-semibold text-ink"
            >
              Ringkasan Dokumen.
            </h2>
          </div>
          {activeStatus ? (
            <button
              type="button"
              onClick={() => onSelectStatus("")}
              className="min-h-[44px] w-fit inline-flex items-center text-[15px] font-normal tracking-[-0.224px] text-apple-blue hover:underline"
            >
              Tampilkan semua dokumen
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectStatus("segera-habis")}
              className="min-h-[44px] w-fit inline-flex items-center text-[15px] font-normal tracking-[-0.224px] text-apple-blue hover:underline"
            >
              Fokus pada Segera Habis
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {STAT_CARDS.map((card) => {
            const isSelected = activeStatus === card.filterValue;
            const displayValue = loading ? "--" : String(ringkasan[card.key]);

            return (
              <button
                key={card.key}
                type="button"
                onClick={() => onSelectStatus(card.filterValue)}
                aria-pressed={isSelected}
                className={`rounded-[28px] bg-gallery-white p-7 text-left flex flex-col justify-between min-h-[156px] transition-colors ${
                  isSelected
                    ? "ring-2 ring-pricing-blue"
                    : "ring-1 ring-transparent hover:ring-hairline-silver"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`text-[13px] leading-[1.3] font-semibold tracking-[-0.12px] ${
                      card.isUrgent ? "text-launch-orange" : "text-ink"
                    }`}
                  >
                    {card.label}
                  </span>
                  {isSelected ? (
                    <span className="text-[12px] font-medium text-apple-blue">
                      Aktif
                    </span>
                  ) : null}
                </div>

                <div className="mt-5">
                  <div className="font-[family-name:var(--font-display)] text-[44px] leading-none font-semibold tracking-[-0.8px] text-ink tabular-nums">
                    {displayValue}
                  </div>
                  <p className="mt-2 text-[12px] leading-[1.33] tracking-[-0.12px] text-slate">
                    {card.caption}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
