'use client';

import { useEffect } from 'react';
import { RotateCcw } from 'lucide-react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[PayHop UI Error]:', error);
  }, [error]);

  return (
    <div
      role="alert"
      className="mx-auto max-w-lg rounded-xl border border-red-200 bg-white p-6 text-center sm:p-8"
    >
      <p className="text-xs font-semibold text-red-700">Gagal memuat data</p>
      <h1 className="mt-1.5 text-lg font-extrabold text-[#0F172A]">
        Data rute belum bisa diambil dari server
      </h1>
      <p className="mt-2 text-xs leading-relaxed text-slate-600">
        {error.message ||
          'Terjadi gangguan saat membaca tarif transfer dari database. Coba muat ulang beberapa saat lagi.'}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F172A] px-5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        <span>Coba lagi</span>
      </button>
    </div>
  );
}
