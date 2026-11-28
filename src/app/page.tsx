export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-lab-white">
      <main className="flex flex-col items-center gap-[var(--spacing-40)] py-[var(--spacing-96)]">
        <h1
          className="font-[family-name:var(--font-display)] text-[52px] leading-[1.11] tracking-[0px] text-figure-black uppercase"
        >
          DocReminder
        </h1>
        <p className="font-[family-name:var(--font-body)] text-[17px] leading-[1.6] tracking-[-0.17px] text-machine-gray max-w-md text-center">
          Pengingat Masa Berlaku KTP, SIM, STNK, dan Paspor
        </p>
      </main>
    </div>
  );
}
