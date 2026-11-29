import type { Metadata } from "next";
import { TambahDokumenView } from "@/components/TambahDokumenView";

export const metadata: Metadata = {
  title: "Tambah Dokumen | DocReminder",
  description: "Catat dokumen baru beserta preview masa berlaku otomatis",
};

export default function TambahDokumenPage() {
  return <TambahDokumenView />;
}
