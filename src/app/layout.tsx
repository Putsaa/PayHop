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

export const metadata: Metadata = {
  title: 'PayHop — Cari Rute Transfer Termurah Antar Bank & E-Wallet',
  description:
    'Bandingkan biaya admin transfer langsung dan lewat perantara antar bank & e-wallet di Indonesia. Tanpa login, tanpa input nomor rekening.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={plusJakarta.variable}>
      <body className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
            <Link href="/" className="flex items-center" aria-label="Beranda PayHop">
              <PayHopLogo />
            </Link>

            <span className="text-xs font-medium text-slate-500">
              Panduan rute transfer &middot; Tanpa login
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span>
              PayHop hanya panduan rute — tidak meminta rekening, saldo, PIN, atau OTP.
            </span>
            <span className="text-slate-400">
              Transaksi dilakukan di aplikasi bank/e-wallet masing-masing.
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}