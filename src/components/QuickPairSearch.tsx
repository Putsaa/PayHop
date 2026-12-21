'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search, X } from 'lucide-react';
import { getProviderSearchTerms } from '@/lib/provider-meta';
import type { Provider } from '@/types/database';
import { ProviderLogo } from './ProviderLogo';

interface QuickPairSearchProps {
  providers: Provider[];
  /** Optional callback if used inside the finder to switch directly without hard navigation */
  onSelectPair?: (fromSlug: string, toSlug: string) => void;
  placeholder?: string;
}

interface PairOption {
  id: string;
  from: Provider;
  to: Provider;
  href: string;
  searchText: string;
}

export function QuickPairSearch({
  providers,
  onSelectPair,
  placeholder = 'Cari rute cepat (contoh: BCA ke DANA, ShopeePay, Livin)...',
}: QuickPairSearchProps) {
  const router = useRouter();
  const inputId = useId();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const allPairs = useMemo<PairOption[]>(() => {
    const terms = new Map(providers.map((p) => [p.slug, getProviderSearchTerms(p)]));
    const list: PairOption[] = [];

    for (const from of providers) {
      for (const to of providers) {
        if (from.slug === to.slug) continue;
        list.push({
          id: `${from.slug}-${to.slug}`,
          from,
          to,
          href: `/rute/${from.slug}-ke-${to.slug}`,
          searchText: `${terms.get(from.slug) ?? ''} ke to ${terms.get(to.slug) ?? ''}`,
        });
      }
    }
    return list;
  }, [providers]);

  const matchedPairs = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      const defaults = [
        'bca-mandiri',
        'bca-dana',
        'dana-bca',
        'shopeepay-bca',
        'bca-bri',
        'gopay-bca',
        'mandiri-bca',
        'bri-bca',
      ];
      return defaults
        .map((id) => allPairs.find((p) => p.id === id))
        .filter((p): p is PairOption => Boolean(p));
    }

    const parts = normalized.split(/\s*(?:->|→|ke|to|-)\s*/).filter(Boolean);
    if (parts.length === 2) {
      const [fromQuery, toQuery] = parts;
      const fromTokens = fromQuery.split(/\s+/).filter(Boolean);
      const toTokens = toQuery.split(/\s+/).filter(Boolean);
      const bySlug = new Map(providers.map((p) => [p.slug, getProviderSearchTerms(p)]));

      return allPairs
        .filter((pair) => {
          const fromText = bySlug.get(pair.from.slug) ?? '';
          const toText = bySlug.get(pair.to.slug) ?? '';
          return (
            fromTokens.every((t) => fromText.includes(t)) &&
            toTokens.every((t) => toText.includes(t))
          );
        })
        .slice(0, 10);
    }

    const tokens = normalized.split(/\s+/).filter(Boolean);
    return allPairs
      .filter((pair) => tokens.every((token) => pair.searchText.includes(token)))
      .slice(0, 10);
  }, [allPairs, providers, query]);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  function pickPair(pair: PairOption) {
    setIsOpen(false);
    setQuery('');
    if (onSelectPair) {
      onSelectPair(pair.from.slug, pair.to.slug);
    } else {
      router.push(pair.href);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) =>
        matchedPairs.length === 0 ? 0 : (prev + 1) % matchedPairs.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) =>
        matchedPairs.length === 0
          ? 0
          : (prev - 1 + matchedPairs.length) % matchedPairs.length
      );
    } else if (e.key === 'Enter' && isOpen) {
      e.preventDefault();
      const target = matchedPairs[activeIndex];
      if (target) pickPair(target);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <label htmlFor={inputId} className="sr-only">
        Cari cepat pasangan rute transfer
      </label>
      <div
        className={`flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 transition-colors ${
          isOpen
            ? 'bg-white ring-2 ring-[#F9572A]/35'
            : 'bg-slate-100/90 hover:bg-slate-100'
        }`}
      >
        <Search className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          autoComplete="off"
          value={query}
          onFocus={() => {
            setIsOpen(true);
            setActiveIndex(0);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="h-10 w-full min-w-0 bg-transparent text-sm text-[#0F172A] placeholder:text-slate-500 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setQuery('');
              setActiveIndex(0);
              inputRef.current?.focus();
            }}
            aria-label="Hapus pencarian rute"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Hasil pencarian pasangan rute"
          className="absolute left-0 right-0 z-40 mt-1 max-h-72 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg"
        >
          <p className="px-2.5 pb-1 pt-1 text-[11px] font-semibold text-slate-500">
            {query.trim() ? 'Hasil pasangan rute' : 'Rute populer untuk dicoba'}
          </p>

          {matchedPairs.length === 0 ? (
            <p className="px-3 py-4 text-center text-xs text-slate-600">
              Tidak ditemukan pasangan rute untuk &ldquo;{query}&rdquo;.
            </p>
          ) : (
            matchedPairs.map((pair, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={pair.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => pickPair(pair)}
                  className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                    active ? 'bg-slate-100' : 'hover:bg-slate-50'
                  }`}
                >
                  <span className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="flex h-6 w-12 shrink-0 items-center justify-center">
                      <ProviderLogo provider={pair.from} size="xs" />
                    </span>
                    <span className="font-semibold text-[#0F172A]">
                      {pair.from.name}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="flex h-6 w-12 shrink-0 items-center justify-center">
                      <ProviderLogo provider={pair.to} size="xs" />
                    </span>
                    <span className="font-semibold text-[#0F172A]">
                      {pair.to.name}
                    </span>
                  </span>

                  <span className="hidden shrink-0 text-[11px] font-medium text-slate-500 sm:inline">
                    Pilih
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
