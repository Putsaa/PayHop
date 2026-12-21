'use client';

import { useCallback, useId, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpDown,
  Check,
  ExternalLink,
  RotateCcw,
  Search,
  Share2,
  X,
} from 'lucide-react';
import {
  formatRupiah,
  getPreferredPopularPairs,
  getProviderSearchTerms,
} from '@/lib/provider-meta';
import { findTransferRoutes } from '@/lib/route-engine';
import type { Provider, TransferEdge } from '@/types/database';
import { MultiProviderPicker } from './MultiProviderPicker';
import { OptionCombobox, type ComboboxOption } from './OptionCombobox';
import { ProviderCombobox } from './ProviderCombobox';
import { ProviderLogo } from './ProviderLogo';
import { QuickPairSearch } from './QuickPairSearch';
import { RouteCard } from './RouteCard';

interface RouteFinderProps {
  providers: Provider[];
  edges: TransferEdge[];
  initialFrom?: string;
  initialTo?: string;
  showQuickSearch?: boolean;
}

type RouteTypeFilter = 'all' | 'direct' | 'two_hop';
type SortOption = 'cheapest' | 'shortest' | 'verified';

const STORAGE_KEY = 'payhop_owned_providers_v1';
const EMPTY_SLUGS: string[] = [];

const storageListeners = new Set<() => void>();
let cachedRawStorage: string | null = null;
let cachedParsedSlugs: string[] = EMPTY_SLUGS;

function subscribeOwnedStorage(callback: () => void) {
  storageListeners.add(callback);
  function handleStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY) callback();
  }
  window.addEventListener('storage', handleStorage);
  return () => {
    storageListeners.delete(callback);
    window.removeEventListener('storage', handleStorage);
  };
}

function getOwnedStorageSnapshot(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRawStorage) return cachedParsedSlugs;
    cachedRawStorage = raw;
    if (!raw) {
      cachedParsedSlugs = EMPTY_SLUGS;
      return cachedParsedSlugs;
    }
    const parsed = JSON.parse(raw);
    cachedParsedSlugs = Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : EMPTY_SLUGS;
    return cachedParsedSlugs;
  } catch {
    return EMPTY_SLUGS;
  }
}

function getOwnedStorageServerSnapshot(): string[] {
  return EMPTY_SLUGS;
}

function writeOwnedStorage(next: string[]) {
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRawStorage = serialized;
    cachedParsedSlugs = next;
  } catch {
    cachedParsedSlugs = next;
  }
  storageListeners.forEach((listener) => listener());
}

const AMOUNT_PRESETS = [25000, 50000, 100000, 250000, 500000, 1000000];

const SORT_OPTIONS: ComboboxOption[] = [
  {
    value: 'cheapest',
    label: 'Paling hemat',
    description: 'Urut dari total biaya admin terkecil',
    keywords: 'termurah murah biaya gratis',
  },
  {
    value: 'shortest',
    label: 'Langkah tersedikit',
    description: 'Utamakan rute langsung 1 langkah',
    keywords: 'cepat langsung 1 langkah',
  },
  {
    value: 'verified',
    label: 'Terbaru diverifikasi',
    description: 'Urut dari tanggal pengecekan terbaru',
    keywords: 'baru update tanggal verifikasi',
  },
];

export function RouteFinder({
  providers,
  edges,
  initialFrom,
  initialTo,
  showQuickSearch = true,
}: RouteFinderProps) {
  const defaultFrom =
    initialFrom && providers.some((p) => p.slug === initialFrom)
      ? initialFrom
      : providers[0]?.slug ?? '';
  const defaultTo =
    initialTo && providers.some((p) => p.slug === initialTo)
      ? initialTo
      : providers.find((p) => p.slug !== defaultFrom)?.slug ?? defaultFrom;

  const amountInputId = useId();
  const methodSearchId = useId();

  const [fromSlug, setFromSlug] = useState(defaultFrom);
  const [toSlug, setToSlug] = useState(defaultTo);
  const [amountInput, setAmountInput] = useState('');
  const storedOwnedSlugs = useSyncExternalStore(
    subscribeOwnedStorage,
    getOwnedStorageSnapshot,
    getOwnedStorageServerSnapshot
  );

  const ownedSlugs = useMemo(() => {
    const validSlugs = new Set(providers.map((p) => p.slug));
    return storedOwnedSlugs.filter((slug) => validSlugs.has(slug));
  }, [storedOwnedSlugs, providers]);

  const setOwnedSlugs = useCallback(
    (updater: string[] | ((prev: string[]) => string[])) => {
      const next =
        typeof updater === 'function' ? updater(ownedSlugs) : updater;
      writeOwnedStorage(next);
    },
    [ownedSlugs]
  );

  const [typeFilter, setTypeFilter] = useState<RouteTypeFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('cheapest');
  const [methodQuery, setMethodQuery] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const numericAmount = useMemo(() => {
    const cleaned = amountInput.replace(/\D/g, '');
    return cleaned ? Number(cleaned) : undefined;
  }, [amountInput]);

  const bridgeCandidates = useMemo(
    () =>
      providers.filter(
        (p) => p.category === 'digital_bank' || p.category === 'ewallet'
      ),
    [providers]
  );

  // All routes ignoring owned/amount filters to tell the user WHY results are empty
  const unfilteredRoutes = useMemo(
    () =>
      findTransferRoutes({
        fromSlug,
        toSlug,
        providers,
        edges,
      }),
    [fromSlug, toSlug, providers, edges]
  );

  const matchedRoutes = useMemo(
    () =>
      findTransferRoutes({
        fromSlug,
        toSlug,
        providers,
        edges,
        amount: numericAmount,
        ownedProviderSlugs: ownedSlugs.length > 0 ? ownedSlugs : undefined,
      }),
    [fromSlug, toSlug, providers, edges, numericAmount, ownedSlugs]
  );

  const routeCounts = useMemo(() => {
    let direct = 0;
    let twoHop = 0;
    for (const r of matchedRoutes) {
      if (r.type === 'direct') direct++;
      else twoHop++;
    }
    return { all: matchedRoutes.length, direct, twoHop };
  }, [matchedRoutes]);

  const visibleRoutes = useMemo(() => {
    const normalized = methodQuery.trim().toLowerCase();

    const filtered = matchedRoutes.filter((route) => {
      if (typeFilter !== 'all' && route.type !== typeFilter) return false;
      if (!normalized) return true;
      const haystack = route.hops
        .map(
          (h) =>
            `${h.edge.method} ${h.edge.quota_note ?? ''} ${getProviderSearchTerms(h.from)} ${getProviderSearchTerms(h.to)}`
        )
        .join(' ')
        .toLowerCase();
      return normalized.split(/\s+/).every((tok) => haystack.includes(tok));
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'shortest') {
        if (a.hops.length !== b.hops.length) return a.hops.length - b.hops.length;
        return a.totalFee - b.totalFee;
      }
      if (sortBy === 'verified') {
        return b.lastVerifiedAt.localeCompare(a.lastVerifiedAt);
      }
      if (a.totalFee !== b.totalFee) return a.totalFee - b.totalFee;
      if (a.hops.length !== b.hops.length) return a.hops.length - b.hops.length;
      return b.lastVerifiedAt.localeCompare(a.lastVerifiedAt);
    });
  }, [matchedRoutes, typeFilter, methodQuery, sortBy]);

  const fromProvider = useMemo(
    () => providers.find((p) => p.slug === fromSlug) ?? null,
    [providers, fromSlug]
  );
  const toProvider = useMemo(
    () => providers.find((p) => p.slug === toSlug) ?? null,
    [providers, toSlug]
  );

  const popularFallback = useMemo(
    () => getPreferredPopularPairs(providers).slice(0, 3),
    [providers]
  );

  function handleSwap() {
    setFromSlug(toSlug);
    setToSlug(fromSlug);
    setMethodQuery('');
  }

  function toggleOwned(slug: string) {
    setOwnedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    );
  }

  function resetFilters() {
    setOwnedSlugs([]);
    setAmountInput('');
    setTypeFilter('all');
    setMethodQuery('');
    setSortBy('cheapest');
  }

  async function handleCopyLink() {
    if (!fromProvider || !toProvider) return;
    const url = `${window.location.origin}/rute/${fromProvider.slug}-ke-${toProvider.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  }

  const pairHref = `/rute/${fromSlug}-ke-${toSlug}`;
  const hasActiveResultFilter =
    typeFilter !== 'all' || methodQuery.trim().length > 0;
  const hasAnyFilter =
    ownedSlugs.length > 0 ||
    numericAmount !== undefined ||
    hasActiveResultFilter;

  const cheapestRoute = matchedRoutes[0] ?? null;

  return (
    <div className="space-y-6">
      {showQuickSearch && (
        <QuickPairSearch
          providers={providers}
          onSelectPair={(nextFrom, nextTo) => {
            setFromSlug(nextFrom);
            setToSlug(nextTo);
            setTypeFilter('all');
            setMethodQuery('');
          }}
        />
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[360px_1fr] lg:gap-8">
        {/* Left Control Panel */}
        <aside className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 lg:sticky lg:top-20">
          <div className="space-y-3">
            <ProviderCombobox
              id="from-provider"
              label="Dari bank atau e-wallet"
              providers={providers}
              value={fromSlug}
              onChange={(slug) => {
                setFromSlug(slug);
                setMethodQuery('');
              }}
              disabledSlug={toSlug}
            />

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" aria-hidden="true" />
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Tukar bank asal dan tujuan"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-100/90 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200/70 hover:text-[#0F172A]"
              >
                <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tukar arah</span>
              </button>
              <div className="h-px flex-1 bg-slate-200" aria-hidden="true" />
            </div>

            <ProviderCombobox
              id="to-provider"
              label="Ke bank atau e-wallet"
              providers={providers}
              value={toSlug}
              onChange={(slug) => {
                setToSlug(slug);
                setMethodQuery('');
              }}
              disabledSlug={fromSlug}
            />
          </div>

          {/* Nominal with presets */}
          <div className="space-y-2 border-t border-slate-200 pt-4">
            <div className="flex items-baseline justify-between">
              <label
                htmlFor={amountInputId}
                className="text-xs font-semibold text-slate-700"
              >
                Nominal transfer
              </label>
              <span className="text-[11px] text-slate-500">Opsional</span>
            </div>

            <div className="flex min-h-[44px] items-center rounded-lg bg-slate-100/80 px-3 transition-colors hover:bg-slate-100 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#F9572A]/35">
              <span className="mr-2 text-xs font-bold text-slate-500">Rp</span>
              <input
                id={amountInputId}
                type="text"
                inputMode="numeric"
                value={
                  numericAmount !== undefined
                    ? numericAmount.toLocaleString('id-ID')
                    : ''
                }
                onChange={(e) => setAmountInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Contoh: 50.000"
                className="h-10 w-full min-w-0 bg-transparent text-sm font-semibold text-[#0F172A] tabular-nums placeholder:font-normal placeholder:text-slate-500 focus:outline-none"
              />
              {numericAmount !== undefined && (
                <button
                  type="button"
                  onClick={() => setAmountInput('')}
                  aria-label="Kosongkan nominal"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Pilih nominal cepat">
              {AMOUNT_PRESETS.map((preset) => {
                const active = numericAmount === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setAmountInput(active ? '' : String(preset))
                    }
                    className={`min-h-[36px] rounded-md px-2 text-[11px] font-semibold tabular-nums transition-colors ${
                      active
                        ? 'bg-[#FFF5F2] text-[#C23B15]'
                        : 'bg-slate-100/80 text-slate-700 hover:bg-slate-200/70'
                    }`}
                  >
                    {preset >= 1000000
                      ? `Rp${preset / 1000000} jt`
                      : `Rp${preset / 1000} rb`}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500">
              Sebagian kuota gratis e-wallet berlaku mulai nominal Rp50.000.
            </p>
          </div>

          {/* Owned bridge multi-select autocomplete */}
          <div className="border-t border-slate-200 pt-4">
            <MultiProviderPicker
              providers={bridgeCandidates}
              selectedSlugs={ownedSlugs}
              onToggle={toggleOwned}
              onSelectAll={() =>
                setOwnedSlugs(bridgeCandidates.map((p) => p.slug))
              }
              onReset={() => setOwnedSlugs([])}
            />
          </div>
        </aside>

        {/* Right Results Board */}
        <section className="min-w-0 space-y-4" aria-live="polite">
          {/* Active route summary bar */}
          <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1">
              <h2 className="flex flex-wrap items-center gap-2 text-base font-bold text-[#0F172A] sm:text-lg">
                {fromProvider && <ProviderLogo provider={fromProvider} size="sm" />}
                <span>{fromProvider?.name ?? fromSlug}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                {toProvider && <ProviderLogo provider={toProvider} size="sm" />}
                <span>{toProvider?.name ?? toSlug}</span>
              </h2>
              <p className="text-xs text-slate-600 tabular-nums">
                {visibleRoutes.length} rute ditampilkan
                {cheapestRoute &&
                  ` · termurah ${formatRupiah(cheapestRoute.totalFee)}`}
                {numericAmount !== undefined &&
                  ` · nominal ${formatRupiah(numericAmount)}`}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-100/90 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200/70 hover:text-[#0F172A]"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-700">Tautan disalin</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Salin tautan</span>
                  </>
                )}
              </button>

              <Link
                href={pairHref}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-100/90 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200/70 hover:text-[#0F172A]"
              >
                <span>Buka halaman</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Real working filter & sort toolbar */}
          {matchedRoutes.length > 0 && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[auto_1fr_200px] md:items-end">
              <div
                role="tablist"
                aria-label="Filter jenis rute"
                className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100/90 p-1"
              >
                {(
                  [
                    { key: 'all', label: 'Semua', count: routeCounts.all },
                    { key: 'direct', label: 'Langsung', count: routeCounts.direct },
                    { key: 'two_hop', label: 'Perantara', count: routeCounts.twoHop },
                  ] as const
                ).map((tab) => {
                  const active = typeFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTypeFilter(tab.key)}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#0F172A] text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`tabular-nums ${
                          active ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <label htmlFor={methodSearchId} className="sr-only">
                  Saring rute berdasarkan metode atau perantara
                </label>
                <div className="flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-100/90 px-3 transition-colors hover:bg-slate-100 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#F9572A]/35">
                  <Search
                    className="h-3.5 w-3.5 shrink-0 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id={methodSearchId}
                    type="text"
                    value={methodQuery}
                    onChange={(e) => setMethodQuery(e.target.value)}
                    placeholder="Filter metode atau perantara..."
                    className="h-10 w-full min-w-0 bg-transparent text-xs text-[#0F172A] placeholder:text-slate-500 focus:outline-none"
                  />
                  {methodQuery && (
                    <button
                      type="button"
                      onClick={() => setMethodQuery('')}
                      aria-label="Hapus filter metode"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-slate-500 hover:bg-slate-100"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <OptionCombobox
                id="sort-routes"
                label="Urutkan rute"
                hideLabel
                compact
                options={SORT_OPTIONS}
                value={sortBy}
                onChange={(val) => setSortBy(val as SortOption)}
                placeholder="Cari urutan..."
              />
            </div>
          )}

          {/* Distinct honest empty states */}
          {fromSlug === toSlug ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
              <p className="font-bold text-[#0F172A]">
                Bank asal dan tujuan sama ({fromProvider?.name ?? fromSlug}).
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Transfer sesama {fromProvider?.name ?? fromSlug} umumnya Rp0. Pilih bank atau e-wallet tujuan yang berbeda untuk membandingkan biaya admin.
              </p>
            </div>
          ) : unfilteredRoutes.length === 0 ? (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
              <p className="font-bold text-[#0F172A]">
                Belum ada rute tercatat untuk {fromProvider?.name} ke {toProvider?.name}.
              </p>
              <p className="text-xs leading-relaxed text-slate-600">
                Data ini ditarik langsung dari database PayHop tanpa simulasi. Coba pilih pasangan rute lain yang sudah tersedia:
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {popularFallback.map((pair) => (
                  <button
                    key={pair.href}
                    type="button"
                    onClick={() => {
                      setFromSlug(pair.from.slug);
                      setToSlug(pair.to.slug);
                      setTypeFilter('all');
                      setMethodQuery('');
                    }}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-100/80 px-3 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-slate-200/70"
                  >
                    <ProviderLogo provider={pair.from} size="xs" />
                    <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                    <ProviderLogo provider={pair.to} size="xs" />
                  </button>
                ))}
              </div>
            </div>
          ) : matchedRoutes.length === 0 || visibleRoutes.length === 0 ? (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
              <p className="font-bold text-[#0F172A]">
                Tidak ada rute yang cocok dengan filter saat ini.
              </p>
              <p className="text-xs leading-relaxed text-slate-600">
                {ownedSlugs.length > 0 &&
                  'Perantara yang kamu pilih membatasi opsi jalur hemat. '}
                {numericAmount !== undefined &&
                  `Nominal ${formatRupiah(numericAmount)} mungkin di bawah minimal transfer beberapa metode. `}
                {methodQuery && `Kata kunci "${methodQuery}" tidak ditemukan.`}
              </p>
              {hasAnyFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset semua filter</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {visibleRoutes.map((route, idx) => (
                <RouteCard
                  key={route.id}
                  route={route}
                  defaultOpenSteps={idx === 0 && route.badge === 'cheapest'}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
