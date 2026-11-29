import type { StatusDokumen } from "@/lib/dokumen";
import type { DokumenItem } from "@/lib/format-ui";

export function StatusLabel({
  status,
  sisaHari,
}: {
  status: StatusDokumen;
  sisaHari?: number | null;
}) {
  if (status === "Kedaluwarsa") {
    return (
      <span className="inline-flex items-center rounded-full bg-ink text-gallery-white px-3 py-1 text-[12px] leading-none font-medium tracking-[-0.12px] whitespace-nowrap">
        Kedaluwarsa
      </span>
    );
  }

  if (status === "Segera Habis") {
    const isH7 = typeof sisaHari === "number" && sisaHari <= 7;
    if (isH7) {
      return (
        <span className="inline-flex items-center rounded-full bg-launch-orange text-gallery-white px-3 py-1 text-[12px] leading-none font-semibold tracking-[-0.12px] whitespace-nowrap">
          Segera Habis (H-7)
        </span>
      );
    }

    const label =
      typeof sisaHari === "number"
        ? "Segera Habis (H-30)"
        : "Segera Habis";

    return (
      <span className="inline-flex items-center text-[12px] leading-[1.33] font-semibold tracking-[-0.12px] text-launch-orange whitespace-nowrap">
        {label}
      </span>
    );
  }

  if (status === "Seumur Hidup") {
    return (
      <span className="inline-flex items-center text-[13px] leading-none font-normal text-slate whitespace-nowrap">
        Seumur Hidup
      </span>
    );
  }

  return (
    <span className="inline-flex items-center text-[13px] leading-none font-medium text-apple-blue whitespace-nowrap">
      Aktif
    </span>
  );
}

export function JenisLabel({ item }: { item: DokumenItem }) {
  if (item.jenis === "CUSTOM") {
    const durasi =
      item.masa_berlaku_tahun === null
        ? "Seumur Hidup"
        : `${item.masa_berlaku_tahun} thn`;
    return (
      <div className="flex flex-col gap-0.5">
        <span className="text-[14px] font-medium text-ink">
          {item.jenis_nama}
        </span>
        <span className="text-[12px] tracking-[-0.12px] text-slate">
          Custom ({durasi})
        </span>
      </div>
    );
  }

  return (
    <span className="text-[13px] font-medium tracking-[-0.12px] text-ink">
      {item.jenis}
    </span>
  );
}
