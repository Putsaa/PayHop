'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  matchesProviderQuery,
} from '@/lib/provider-meta';
import type { Provider, ProviderCategory } from '@/types/database';
import { ProviderLogo } from './ProviderLogo';

interface ProviderComboboxProps {
  id: string;
  label: string;
  providers: Provider[];
  value: string;
  onChange: (slug: string) => void;
  placeholder?: string;
  hint?: string;
  disabledSlug?: string;
}

export function ProviderCombobox({
  id,
  label,
  providers,
  value,
  onChange,
  placeholder = 'Cari bank atau e-wallet...',
  hint,
  disabledSlug,
}: ProviderComboboxProps) {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const selectedProvider = useMemo(
    () => providers.find((p) => p.slug === value) ?? null,
    [providers, value]
  );

  const filteredProviders = useMemo(() => {
    const matched = providers.filter((p) => matchesProviderQuery(p, query));
    return matched.sort((a, b) => {
      const catDiff =
        CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);
      if (catDiff !== 0) return catDiff;
      return a.name.localeCompare(b.name, 'id');
    });
  }, [providers, query]);

  const groupedProviders = useMemo(() => {
    const groups: { category: ProviderCategory; items: { provider: Provider; flatIndex: number }[] }[] = [];
    let flatIndex = 0;

    for (const category of CATEGORY_ORDER) {
      const items = filteredProviders
        .filter((p) => p.category === category)
        .map((provider) => ({ provider, flatIndex: flatIndex++ }));
      if (items.length > 0) {
        groups.push({ category, items });
      }
    }
    return groups;
  }, [filteredProviders]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setQuery('');
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-option-index="${activeIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, isOpen]);

  function openList() {
    setIsOpen(true);
    const currentIdx = filteredProviders.findIndex((p) => p.slug === value);
    setActiveIndex(currentIdx >= 0 ? currentIdx : 0);
  }

  function selectProvider(provider: Provider) {
    onChange(provider.slug);
    setIsOpen(false);
    setQuery('');
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        openList();
        return;
      }
      setActiveIndex((prev) =>
        filteredProviders.length === 0 ? 0 : (prev + 1) % filteredProviders.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        openList();
        return;
      }
      setActiveIndex((prev) =>
        filteredProviders.length === 0
          ? 0
          : (prev - 1 + filteredProviders.length) % filteredProviders.length
      );
    } else if (e.key === 'Home' && isOpen) {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End' && isOpen) {
      e.preventDefault();
      setActiveIndex(Math.max(0, filteredProviders.length - 1));
    } else if (e.key === 'Enter' && isOpen) {
      e.preventDefault();
      const chosen = filteredProviders[activeIndex];
      if (chosen) selectProvider(chosen);
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      setIsOpen(false);
      setQuery('');
    }
  }

  const activeOption = isOpen ? filteredProviders[activeIndex] : undefined;

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-slate-700"
        >
          {label}
        </label>
        {selectedProvider && (
          <span className="text-[11px] font-medium text-slate-500">
            {CATEGORY_LABELS[selectedProvider.category]}
          </span>
        )}
      </div>

      <div
        className={`relative flex min-h-[48px] items-center gap-2.5 rounded-lg px-3 transition-colors ${
          isOpen
            ? 'bg-white ring-2 ring-[#F9572A]/35'
            : 'bg-slate-100/80 hover:bg-slate-100'
        }`}
      >
        {isOpen ? (
          <Search
            className="h-4 w-4 shrink-0 text-slate-500"
            aria-hidden="true"
          />
        ) : selectedProvider ? (
          <span className="flex shrink-0 items-center justify-center">
            <ProviderLogo provider={selectedProvider} size="xs" />
          </span>
        ) : (
          <Search
            className="h-4 w-4 shrink-0 text-slate-500"
            aria-hidden="true"
          />
        )}

        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            activeOption ? `${listboxId}-opt-${activeOption.slug}` : undefined
          }
          autoComplete="off"
          value={isOpen ? query : selectedProvider?.name ?? ''}
          placeholder={
            isOpen && selectedProvider
              ? `Cari ganti ${selectedProvider.name} (contoh: Livin, BRImo)...`
              : placeholder
          }
          onFocus={() => {
            setQuery('');
            openList();
          }}
          onClick={() => {
            if (!isOpen) {
              setQuery('');
              openList();
            }
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          className="h-11 w-full min-w-0 bg-transparent text-sm font-semibold text-[#0F172A] placeholder:font-normal placeholder:text-slate-500 focus:outline-none"
        />

        {isOpen && query ? (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setQuery('');
              setActiveIndex(0);
              inputRef.current?.focus();
            }}
            aria-label="Hapus kata pencarian"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            tabIndex={-1}
            aria-label={isOpen ? 'Tutup daftar pilihan' : 'Buka daftar pilihan'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (isOpen) {
                setIsOpen(false);
                setQuery('');
              } else {
                inputRef.current?.focus();
                openList();
              }
            }}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {hint && !isOpen && (
        <p className="text-[11px] text-slate-500">{hint}</p>
      )}

      {isOpen && (
        <div
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label={`Pilih ${label}`}
          className="absolute left-0 right-0 z-40 mt-1 max-h-72 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg"
        >
          {groupedProviders.length === 0 ? (
            <div className="px-3 py-5 text-center text-xs text-slate-600">
              <p className="font-semibold text-[#0F172A]">
                Tidak ada yang cocok dengan &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-slate-500">
                Coba nama bank atau aplikasi seperti BCA, Livin, BRImo, DANA, atau SeaBank.
              </p>
            </div>
          ) : (
            groupedProviders.map((group) => (
              <div key={group.category} className="mb-1 last:mb-0">
                <div className="px-2.5 pb-1 pt-2 text-[11px] font-semibold text-slate-500 first:pt-1">
                  {CATEGORY_LABELS[group.category]}
                </div>
                {group.items.map(({ provider, flatIndex }) => {
                  const isSelected = provider.slug === value;
                  const isActive = flatIndex === activeIndex;
                  const isSameAsOther = provider.slug === disabledSlug;

                  return (
                    <button
                      key={provider.id}
                      id={`${listboxId}-opt-${provider.slug}`}
                      data-option-index={flatIndex}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setActiveIndex(flatIndex)}
                      onClick={() => selectProvider(provider)}
                      className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left transition-colors ${
                        isActive
                          ? 'bg-slate-100 text-[#0F172A]'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="flex h-7 w-14 shrink-0 items-center justify-center">
                          <ProviderLogo provider={provider} size="xs" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-[#0F172A]">
                            {provider.name}
                          </span>
                          {isSameAsOther && (
                            <span className="block text-[11px] text-amber-800">
                              Sama dengan pilihan satunya
                            </span>
                          )}
                        </span>
                      </span>

                      {isSelected && (
                        <Check
                          className="h-4 w-4 shrink-0 text-[#C23B15]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
