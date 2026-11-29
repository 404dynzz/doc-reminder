"use client";

import type { RingkasanData } from "@/lib/format-ui";
import { AnimatedCard } from "./AnimatedCard";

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
    caption: "Melewati tanggal habis",
    filterValue: "kedaluwarsa",
  },
  {
    key: "seumur_hidup",
    label: "Seumur Hidup",
    caption: "Tanpa batas waktu",
    filterValue: "seumur-hidup",
  },
];

function resolveGridSpanClass(index: number): string {
  if (index === 0) {
    return "col-span-2 sm:col-span-2 lg:col-span-1";
  }
  if (index <= 2) {
    return "col-span-1 sm:col-span-2 lg:col-span-1";
  }
  return "col-span-1 sm:col-span-3 lg:col-span-1";
}

export function RingkasanRail({
  ringkasan,
  loading,
  activeStatus,
  onSelectStatus,
}: RingkasanRailProps) {
  return (
    <section
      aria-labelledby="ringkasan-heading"
      className="bg-studio-mist border-b border-hairline-silver py-8 sm:py-10 scroll-mt-20"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2
              id="ringkasan-heading"
              className="font-[family-name:var(--font-display)] text-[22px] sm:text-[28px] leading-[1.12] tracking-[-0.03em] font-semibold text-ink scroll-mt-20"
            >
              Ringkasan Dokumen
            </h2>
          </div>

          {activeStatus ? (
            <button
              type="button"
              onClick={() => onSelectStatus("")}
              className="min-h-[44px] w-fit inline-flex items-center text-[14px] font-normal tracking-[-0.224px] text-apple-blue hover:underline"
            >
              Tampilkan semua dokumen
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectStatus("segera-habis")}
              className="min-h-[44px] w-fit inline-flex items-center text-[14px] font-normal tracking-[-0.224px] text-apple-blue hover:underline"
            >
              Fokus pada Segera Habis
            </button>
          )}
        </div>

        {/* Three-state layout: phone 2-col (Total full row), tablet 6-col (3+2 balanced), laptop 5-col */}
        <div className="grid grid-cols-2 sm:grid-cols-6 lg:grid-cols-5 gap-3 sm:gap-4">
          {STAT_CARDS.map((card, index) => {
            const isSelected = activeStatus === card.filterValue;
            const displayValue = loading ? "--" : String(ringkasan[card.key]);
            const isTotalCard = index === 0;

            return (
              <AnimatedCard
                key={card.key}
                index={index}
                enableHover
                className={resolveGridSpanClass(index)}
              >
                <button
                  type="button"
                  onClick={() => onSelectStatus(card.filterValue)}
                  aria-pressed={isSelected}
                  className={`w-full h-full rounded-[20px] sm:rounded-[24px] bg-gallery-white p-4 sm:p-5 text-left flex transition-colors ${
                    isTotalCard
                      ? "flex-row items-center justify-between sm:flex-col sm:items-stretch sm:justify-between min-h-[76px] sm:min-h-[124px]"
                      : "flex-col justify-between min-h-[104px] sm:min-h-[124px]"
                  } ${
                    isSelected
                      ? "ring-2 ring-pricing-blue"
                      : "ring-1 ring-hairline-silver/70 hover:ring-steel"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`block text-[13px] leading-[1.3] font-semibold tracking-[-0.12px] ${
                          card.isUrgent ? "text-launch-orange" : "text-ink"
                        }`}
                      >
                        {card.label}
                      </span>
                      {isTotalCard ? (
                        <span className="block sm:hidden mt-0.5 text-[12px] text-slate">
                          {card.caption}
                        </span>
                      ) : null}
                    </div>
                    {isSelected ? (
                      <span className="hidden sm:inline text-[12px] font-medium text-apple-blue">
                        Aktif
                      </span>
                    ) : null}
                  </div>

                  <div className={isTotalCard ? "sm:mt-4 text-right sm:text-left" : "mt-3 sm:mt-4"}>
                    <div className="font-[family-name:var(--font-display)] text-[28px] sm:text-[36px] leading-none font-semibold tracking-[-0.6px] text-ink tabular-nums">
                      {displayValue}
                    </div>
                    <p
                      className={`mt-1.5 text-[12px] leading-[1.33] tracking-[-0.12px] text-slate ${
                        isTotalCard ? "hidden sm:block" : ""
                      }`}
                    >
                      {card.caption}
                    </p>
                  </div>
                </button>
              </AnimatedCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
