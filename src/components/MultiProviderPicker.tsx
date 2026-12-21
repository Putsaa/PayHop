'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';
import { CATEGORY_LABELS, matchesProviderQuery } from '@/lib/provider-meta';
import type { Provider } from '@/types/database';
import { ProviderLogo } from './ProviderLogo';

interface MultiProviderPickerProps {
  providers: Provider[];
  selectedSlugs: string[];
  onToggle: (slug: string) => void;
  onSelectAll: () => void;
  onReset: () => void;
}

export function MultiProviderPicker({
  providers,
  selectedSlugs,
  onToggle,
  onSelectAll,
  onReset,
}: MultiProviderPickerProps) {
  const inputId = useId();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const selectedProviders = useMemo(
    () =>
      selectedSlugs
        .map((slug) => providers.find((p) => p.slug === slug))
        .filter((p): p is Provider => Boolean(p)),
    [providers, selectedSlugs]
  );

  const filteredProviders = useMemo(
    () => providers.filter((p) => matchesProviderQuery(p, query)),
    [providers, query]
  );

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

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) =>
        filteredProviders.length === 0 ? 0 : (prev + 1) % filteredProviders.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) =>
        filteredProviders.length === 0
          ? 0
          : (prev - 1 + filteredProviders.length) % filteredProviders.length
      );
    } else if (e.key === 'Enter' && isOpen) {
      e.preventDefault();
      const target = filteredProviders[activeIndex];
      if (target) {
        onToggle(target.slug);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setQuery('');
    }
  }

  const allSelected =
    providers.length > 0 && selectedSlugs.length === providers.length;

  return (
    <div ref={containerRef} className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-xs font-semibold text-slate-700"
        >
          Perantara yang kamu punya
        </label>
        <div className="flex items-center gap-3">
          {!allSelected && (
            <button
              type="button"
              onClick={onSelectAll}
              className="text-[11px] font-semibold text-slate-600 hover:text-[#0F172A] hover:underline"
            >
              Pilih semua
            </button>
          )}
          {selectedSlugs.length > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="text-[11px] font-semibold text-[#C23B15] hover:underline"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <p className="text-xs text-slate-500">
        {selectedSlugs.length === 0
          ? 'Kosongkan untuk menampilkan semua opsi bank digital dan e-wallet perantara.'
          : `${selectedSlugs.length} perantara dipilih untuk memfilter rute hemat.`}
      </p>

      {/* Autocomplete search box */}
      <div className="relative">
        <div
          className={`flex min-h-[44px] items-center gap-2 rounded-lg px-3 transition-colors ${
            isOpen
              ? 'bg-white ring-2 ring-[#F9572A]/35'
              : 'bg-slate-100/80 hover:bg-slate-100'
          }`}
        >
          <Search className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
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
            placeholder="Cari & tambah perantara (blu, SeaBank, Jago...)"
            className="h-10 w-full min-w-0 bg-transparent text-xs text-[#0F172A] placeholder:text-slate-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Hapus pencarian perantara"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {isOpen && (
          <div
            id={listboxId}
            role="listbox"
            aria-multiselectable="true"
            aria-label="Daftar perantara"
            className="absolute left-0 right-0 z-30 mt-1 max-h-60 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
          >
            {filteredProviders.length === 0 ? (
              <p className="px-3 py-3 text-center text-xs text-slate-500">
                Tidak ada perantara cocok dengan &ldquo;{query}&rdquo;.
              </p>
            ) : (
              filteredProviders.map((provider, idx) => {
                const checked = selectedSlugs.includes(provider.slug);
                const active = idx === activeIndex;
                return (
                  <button
                    key={provider.id}
                    type="button"
                    role="option"
                    aria-selected={checked}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => onToggle(provider.slug)}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                      active ? 'bg-slate-100' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-6 w-12 shrink-0 items-center justify-center">
                        <ProviderLogo provider={provider} size="xs" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-[#0F172A]">
                          {provider.name}
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          {CATEGORY_LABELS[provider.category]}
                        </span>
                      </span>
                    </span>

                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded ${
                        checked
                          ? 'bg-[#C23B15] text-white'
                          : 'bg-slate-200/80 text-slate-600'
                      }`}
                    >
                      {checked ? (
                        <Check className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Selected chips (removable) */}
      {selectedProviders.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label="Perantara terpilih">
          {selectedProviders.map((provider) => (
            <button
              key={provider.id}
              type="button"
              onClick={() => onToggle(provider.slug)}
              aria-label={`Hapus ${provider.name} dari filter`}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-[#FFF5F2] pl-2 pr-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#FFE8E0]"
            >
              <ProviderLogo provider={provider} size="xs" />
              <span className="max-w-[96px] truncate">{provider.name}</span>
              <X className="h-3.5 w-3.5 shrink-0 text-[#C23B15]" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}

      {/* Quick toggle grid with real logos */}
      <div className="grid grid-cols-2 gap-1.5">
        {providers.map((provider) => {
          const checked = selectedSlugs.includes(provider.slug);
          return (
            <button
              key={provider.id}
              type="button"
              aria-pressed={checked}
              onClick={() => onToggle(provider.slug)}
              className={`flex min-h-[44px] items-center gap-2 rounded-md px-2.5 py-1.5 text-left transition-colors ${
                checked
                  ? 'bg-[#FFF5F2] text-[#0F172A]'
                  : 'bg-slate-100/75 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span
                className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded ${
                  checked
                    ? 'bg-[#C23B15] text-white'
                    : 'bg-white'
                }`}
              >
                {checked && <Check className="h-3 w-3" aria-hidden="true" />}
              </span>
              <span className="flex min-w-0 flex-1 flex-col leading-tight">
                <span className="truncate text-xs font-semibold text-[#0F172A]">
                  {provider.name}
                </span>
                <span className="truncate text-[10px] text-slate-500">
                  {CATEGORY_LABELS[provider.category]}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
