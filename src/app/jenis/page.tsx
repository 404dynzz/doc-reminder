import type { Metadata } from "next";
import { JenisDokumenManager } from "@/components/JenisDokumenManager";

export const metadata: Metadata = {
  title: "Kelola Jenis Dokumen | DocReminder",
  description: "Lihat jenis bawaan dan tambah jenis dokumen custom baru",
};

export default function JenisDokumenPage() {
  return <JenisDokumenManager />;
}
