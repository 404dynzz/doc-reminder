"use client";

import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/", label: "Dashboard", match: "dashboard" },
  { href: "/jenis", label: "Kelola Jenis", match: "jenis" },
] as const;

type LinkMatchKey = (typeof NAV_LINKS)[number]["match"];

function resolveActiveMatch(pathname: string): LinkMatchKey | null {
  if (
    pathname === "/" ||
    (pathname.startsWith("/dokumen/") && pathname !== "/dokumen/tambah")
  ) {
    return "dashboard";
  }
  if (pathname.startsWith("/jenis")) {
    return "jenis";
  }
  return null;
}

function EditorialHeaderContent() {
  const pathname = usePathname();
  const activeKey = resolveActiveMatch(pathname);
  const isTambahPage = pathname === "/dokumen/tambah";

  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const mobileOpen = openOnPath === pathname;
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleScroll() {
      const y = window.scrollY;
      if (progressRef.current) {
        const max =
          document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenOnPath(null);
        menuBtnRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  /* Always use dark frosted glass pill so it stays high-contrast over #efeee9 paper */
  const solidGlass = true;

  return (
    <>
      <div
        ref={progressRef}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] bg-accent origin-left z-50 pointer-events-none"
        style={{ transform: "scaleX(0)" }}
      />

      <div className="max-w-[1440px] mx-auto px-3 sm:px-8 pt-3 sm:pt-3.5">
        <div
          className={`relative h-14 px-3.5 sm:px-5 rounded-full flex items-center justify-between gap-2 transition-all duration-300 ${
            solidGlass
              ? "bg-[#0b0b0b]/85 backdrop-blur-md border border-white/15 text-white shadow-[0_14px_40px_rgba(0,0,0,0.22)]"
              : "bg-transparent border border-white/10 text-white"
          }`}
        >
          {/* Brand */}
          <Link
            href="/"
            onClick={(e) => {
              if (pathname === "/") {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            className="font-[family-name:var(--font-display)] text-[14px] sm:text-[18px] leading-none tracking-[-0.04em] font-bold uppercase whitespace-nowrap min-h-[44px] inline-flex items-center shrink-0"
          >
            <span>DOC</span>
            <span className="text-accent px-0.5 sm:px-1">/</span>
            <span>REMINDER</span>
          </Link>

          {/* Right side: Nav + Primary CTA + Mobile trigger */}
          <div className="flex items-center gap-2 md:gap-3">
            <nav
              aria-label="Navigasi utama"
              className="hidden md:flex items-center gap-1 p-1 rounded-full border border-white/15"
            >
              {NAV_LINKS.map((item) => {
                const active = activeKey === item.match;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={(e) => {
                      if (item.href === "/" && pathname === "/") {
                        e.preventDefault();
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }
                    }}
                    className={`min-h-[38px] px-4 rounded-full text-[12px] uppercase tracking-[0.1em] leading-none inline-flex items-center whitespace-nowrap transition-colors ${
                      active
                        ? "bg-white text-[#0b0b0b] font-semibold"
                        : "text-white/85 hover:bg-white/15 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <Link
              href="/dokumen/tambah"
              aria-current={isTambahPage ? "page" : undefined}
              className={`min-h-[40px] px-4 sm:px-5 rounded-full text-[11px] uppercase tracking-[0.1em] leading-none font-semibold whitespace-nowrap inline-flex items-center transition-all ${
                isTambahPage
                  ? "bg-acid text-[#0b0b0b]"
                  : "bg-white text-[#0b0b0b] hover:bg-acid"
              }`}
            >
              <span className="sm:hidden">+ Tambah</span>
              <span className="hidden sm:inline">+ Tambah Dokumen</span>
            </Link>

            <button
              ref={menuBtnRef}
              type="button"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-dropdown"
              aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
              onClick={() =>
                setOpenOnPath((prev) => (prev === pathname ? null : pathname))
              }
              className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-white/20 text-white hover:bg-white/10 transition-colors"
            >
              <svg
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {mobileOpen ? (
                  <>
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </>
                ) : (
                  <>
                    <line x1="4" y1="7" x2="20" y2="7" />
                    <line x1="4" y1="12" x2="20" y2="12" />
                    <line x1="4" y1="17" x2="20" y2="17" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <nav
            id="mobile-nav-dropdown"
            aria-label="Navigasi seluler"
            className="md:hidden mt-2 rounded-[22px] bg-[#0b0b0b]/95 backdrop-blur-md border border-white/15 p-2 flex flex-col gap-1 text-white shadow-xl"
          >
            {NAV_LINKS.map((item) => {
              const active = activeKey === item.match;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    setOpenOnPath(null);
                    if (item.href === "/" && pathname === "/") {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                  className={`min-h-[44px] px-4 rounded-full text-[13px] uppercase tracking-[0.08em] inline-flex items-center transition-colors ${
                    active
                      ? "bg-white text-[#0b0b0b] font-semibold"
                      : "text-white/85 hover:bg-white/10"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/dokumen/tambah"
              aria-current={isTambahPage ? "page" : undefined}
              onClick={() => setOpenOnPath(null)}
              className="min-h-[44px] px-4 rounded-full text-[13px] uppercase tracking-[0.08em] font-semibold text-acid hover:bg-white/10 inline-flex items-center transition-colors"
            >
              + Tambah Dokumen Baru
            </Link>
          </nav>
        ) : null}
      </div>
    </>
  );
}

function EditorialHeaderFallback() {
  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-3.5">
      <div className="relative h-14 px-4 sm:px-5 rounded-full bg-[#0b0b0b]/85 backdrop-blur-md border border-white/15 text-white flex items-center justify-between">
        <Link
          href="/"
          className="font-[family-name:var(--font-display)] text-[16px] sm:text-[18px] leading-none tracking-[-0.04em] font-bold uppercase whitespace-nowrap min-h-[44px] inline-flex items-center"
        >
          <span>DOC</span>
          <span className="text-accent px-1">/</span>
          <span>REMINDER</span>
        </Link>
        <Link
          href="/dokumen/tambah"
          className="min-h-[40px] px-4 sm:px-5 rounded-full bg-white text-[#0b0b0b] text-[11px] uppercase tracking-[0.1em] leading-none font-semibold whitespace-nowrap inline-flex items-center"
        >
          + Tambah Dokumen
        </Link>
      </div>
    </div>
  );
}

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink relative">
      <div className="noise-overlay" aria-hidden="true" />

      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[#0b0b0b] focus:text-white focus:px-4 focus:py-2 focus:text-[13px] focus:font-medium"
      >
        Langsung ke konten utama
      </a>

      <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none">
        <div className="pointer-events-auto">
          <Suspense fallback={<EditorialHeaderFallback />}>
            <EditorialHeaderContent />
          </Suspense>
        </div>
      </header>

      <main id="konten-utama" className="flex-1 pt-20 sm:pt-22">
        {children}
      </main>

      <footer className="bg-[#0b0b0b] text-white py-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-[family-name:var(--font-display)] text-[15px] font-semibold tracking-[-0.02em]">
              DOC<span className="text-accent px-0.5">/</span>REMINDER
            </p>
            <p className="mt-1 text-[12px] text-white/65">
              Pengingat Masa Berlaku Dokumen Pribadi (Data demo lokal fiktif, tanpa login)
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-[12px] uppercase tracking-[0.1em] text-white/75">
            <Link href="/" className="hover:text-acid transition-colors">
              Dashboard
            </Link>
            <Link
              href="/dokumen/tambah"
              className="hover:text-acid transition-colors"
            >
              Tambah Dokumen
            </Link>
            <Link href="/jenis" className="hover:text-acid transition-colors">
              Kelola Jenis
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
