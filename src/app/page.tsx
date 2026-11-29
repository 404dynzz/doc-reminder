import { Suspense } from "react";
import { DocReminderDashboard } from "@/components/DocReminderDashboard";

function DashboardSkeleton() {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-10">
      <div
        role="status"
        className="rounded-[24px] bg-studio-mist p-7 text-[15px] text-slate"
      >
        Memuat dashboard dokumen...
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DocReminderDashboard />
    </Suspense>
  );
}
