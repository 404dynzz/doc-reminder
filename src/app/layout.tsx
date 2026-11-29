import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { MotionScrollProvider } from "@/components/MotionScrollProvider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "DocReminder: Pengingat Masa Berlaku Dokumen",
  description:
    "Pantau masa berlaku KTP, SIM, STNK, Paspor, dan dokumen custom dengan hitungan sisa hari otomatis.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-gallery-white text-ink"
      >
        <MotionScrollProvider>
          <AppShell>{children}</AppShell>
        </MotionScrollProvider>
      </body>
    </html>
  );
}
