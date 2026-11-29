import { Suspense } from "react";
import type { Metadata } from "next";
import { DokumenDetailView } from "@/components/DokumenDetailView";

export const metadata: Metadata = {
  title: "Detail Dokumen | DocReminder",
  description: "Lihat detail, ubah tanggal terbit, atau hapus dokumen",
};

function DetailSkeleton() {
  return (
    <section className="py-8 sm:py-10">
      <div className="max-w-[920px] mx-auto px-4 sm:px-8">
        <div
          role="status"
          className="rounded-[24px] bg-studio-mist p-7 text-[15px] text-slate"
        >
          Menyiapkan halaman detail dokumen...
        </div>
      </div>
    </section>
  );
}

async function DokumenDetailContent({
  params,
}: Pick<PageProps<"/dokumen/[id]">, "params">) {
  const { id } = await params;
  return <DokumenDetailView dokumenId={id} />;
}

export default function DokumenDetailPage({
  params,
}: PageProps<"/dokumen/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <DokumenDetailContent params={params} />
    </Suspense>
  );
}
