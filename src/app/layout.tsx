import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import Link from 'next/link';
import { PayHopLogo } from '@/components/PayHopLogo';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
});

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://pay-hop.vercel.app'
).replace(/\/$/, '');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'PayHop: Cari Rute Transfer Termurah Antar Bank & E-Wallet',
  description:
    'Bandingkan biaya admin transfer langsung dan lewat perantara antar bank dan e-wallet di Indonesia tanpa login dan tanpa input nomor rekening.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={plusJakarta.variable}>
      <body className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#0F172A] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
        >
          Lewati ke konten utama
        </a>

        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-md"
              aria-label="Beranda PayHop"
            >
              <PayHopLogo />
            </Link>

            <nav aria-label="Navigasi utama" className="flex items-center gap-1 sm:gap-2">
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#0F172A] sm:text-sm"
              >
                Cari rute
              </Link>
              <Link
                href="/#rute-populer"
                className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#0F172A] sm:text-sm"
              >
                Rute populer
              </Link>
              <Link
                href="/#direktori-bank"
                className="hidden min-h-[44px] items-center rounded-lg px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#0F172A] sm:inline-flex sm:text-sm"
              >
                Daftar bank
              </Link>
            </nav>
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:py-10"
        >
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="space-y-1">
              <p className="font-semibold text-[#0F172A]">PayHop</p>
              <p>
                Panduan perbandingan biaya admin transfer. Tidak meminta nomor rekening, saldo, PIN, atau OTP.
              </p>
            </div>
            <p className="text-slate-500">
              Transaksi tetap dilakukan langsung di aplikasi bank atau e-wallet masing-masing.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
