import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center sm:p-8">
      <p className="text-xs font-semibold text-slate-500">404</p>
      <h1 className="mt-1 text-lg font-extrabold text-[#0F172A]">
        Rute tidak ditemukan
      </h1>
      <p className="mt-2 text-xs leading-relaxed text-slate-600">
        Halaman atau kombinasi bank dan e-wallet yang kamu cari belum tersedia.
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0F172A] px-5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
      >
        Kembali ke beranda
      </Link>
    </div>
  );
}
