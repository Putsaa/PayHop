'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpDown } from 'lucide-react';
import { findTransferRoutes } from '@/lib/route-engine';
import type { Provider, TransferEdge } from '@/types/database';
import { RouteCard } from './RouteCard';

interface RouteFinderProps {
  providers: Provider[];
  edges: TransferEdge[];
  initialFrom?: string;
  initialTo?: string;
}

const STORAGE_KEY = 'payhop_owned_providers_v1';

export function RouteFinder({
  providers,
  edges,
  initialFrom = 'bca',
  initialTo = 'mandiri',
}: RouteFinderProps) {
  const [fromSlug, setFromSlug] = useState(initialFrom);
  const [toSlug, setToSlug] = useState(initialTo);
  const [amountInput, setAmountInput] = useState('');
  const [ownedSlugs, setOwnedSlugs] = useState<string[]>([]);
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setOwnedSlugs(parsed.filter((item): item is string => typeof item === 'string'));
        }
      }
    } catch {
      // Abaikan jika browser memblokir storage
    } finally {
      setHasLoadedStorage(true);
    }
  }, []);

  useEffect(() => {
    if (!hasLoadedStorage) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ownedSlugs));
    } catch {
      // Abaikan jika storage penuh/diblokir
    }
  }, [ownedSlugs, hasLoadedStorage]);

  const numericAmount = useMemo(() => {
    const cleaned = amountInput.replace(/\D/g, '');
    return cleaned ? Number(cleaned) : undefined;
  }, [amountInput]);

  const routes = useMemo(() => {
    return findTransferRoutes({
      fromSlug,
      toSlug,
      providers,
      edges,
      amount: numericAmount,
      ownedProviderSlugs: ownedSlugs.length > 0 ? ownedSlugs : undefined,
    });
  }, [fromSlug, toSlug, providers, edges, numericAmount, ownedSlugs]);

  const bridgeCandidates = useMemo(
    () =>
      providers.filter(
        (p) => p.category === 'digital_bank' || p.category === 'ewallet'
      ),
    [providers]
  );

  function handleSwap() {
    setFromSlug(toSlug);
    setToSlug(fromSlug);
  }

  function toggleOwned(slug: string) {
    setOwnedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    );
  }

  const fromName = providers.find((p) => p.slug === fromSlug)?.name ?? fromSlug;
  const toName = providers.find((p) => p.slug === toSlug)?.name ?? toSlug;

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[330px_1fr] lg:gap-8">
      {/* Kolom Kiri: Panel Kontrol */}
      <aside className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5 lg:sticky lg:top-24">
        <div className="space-y-3">
          {/* Dari mana */}
          <div className="space-y-1">
            <label
              htmlFor="from-provider"
              className="block text-xs font-semibold text-slate-600"
            >
              Dari
            </label>
            <select
              id="from-provider"
              value={fromSlug}
              onChange={(e) => setFromSlug(e.target.value)}
              className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-[#0F172A] focus:border-[#F9572A] focus:outline-none"
            >
              {providers.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Tombol Tukar */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-100" />
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Tukar asal dan tujuan"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-slate-300 hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span>Tukar</span>
            </button>
            <div className="h-px flex-1 bg-slate-100" />
          </div>

          {/* Ke mana */}
          <div className="space-y-1">
            <label
              htmlFor="to-provider"
              className="block text-xs font-semibold text-slate-600"
            >
              Ke
            </label>
            <select
              id="to-provider"
              value={toSlug}
              onChange={(e) => setToSlug(e.target.value)}
              className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-[#0F172A] focus:border-[#F9572A] focus:outline-none"
            >
              {providers.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Nominal Opsional (Polos tanpa chip) */}
          <div className="space-y-1 pt-2">
            <div className="flex items-baseline justify-between">
              <label
                htmlFor="transfer-amount"
                className="text-xs font-semibold text-slate-600"
              >
                Nominal
              </label>
              <span className="text-[11px] text-slate-400">Opsional</span>
            </div>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                Rp
              </span>
              <input
                id="transfer-amount"
                type="text"
                inputMode="numeric"
                value={
                  numericAmount !== undefined
                    ? numericAmount.toLocaleString('id-ID')
                    : ''
                }
                onChange={(e) => setAmountInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Contoh: 100.000"
                className="h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm font-semibold text-[#0F172A] tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-[#F9572A] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Checklist Dompet Milik User */}
        <div className="mt-5 border-t border-slate-200 pt-4">
          <div className="flex items-baseline justify-between">
            <p className="text-xs font-semibold text-slate-700">
              Perantara yang kamu punya
            </p>
            {ownedSlugs.length > 0 && (
              <button
                type="button"
                onClick={() => setOwnedSlugs([])}
                className="text-[11px] font-medium text-[#F9572A] hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Kosongkan untuk melihat semua opsi perantara.
          </p>

          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
            {bridgeCandidates.map((provider) => {
              const checked = ownedSlugs.includes(provider.slug);
              return (
                <label
                  key={provider.id}
                  className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleOwned(provider.slug)}
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-[#F9572A] cursor-pointer"
                  />
                  <span className="truncate">{provider.name}</span>
                </label>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Kolom Kanan: Papan Hasil Rute */}
      <section className="space-y-3" aria-live="polite">
        <div className="flex items-baseline justify-between border-b border-slate-200 pb-2.5">
            <h2 className="flex flex-wrap items-center gap-2 text-base font-bold text-[#0F172A]">
                <span>{fromName}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                <span>{toName}</span>
            </h2>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
                {routes.length} rute
            </span>
        </div>

        {fromSlug === toSlug ? (
          <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">
            <p className="font-semibold text-[#0F172A]">
              Bank asal dan tujuan sama ({fromName}).
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Transfer sesama {fromName} umumnya gratis Rp0. Pilih tujuan berbeda untuk membandingkan biaya.
            </p>
          </div>
        ) : routes.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">
            <p className="font-semibold text-[#0F172A]">
              Belum ada rute tercatat untuk pilihan ini.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {ownedSlugs.length > 0
                ? 'Coba klik Reset pada filter perantara atau ubah nominal transfer.'
                : 'Coba rute contoh lain seperti BCA ke Bank Mandiri, BCA ke DANA, atau DANA ke BCA.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {routes.map((route) => (
              <RouteCard key={route.id} route={route} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}