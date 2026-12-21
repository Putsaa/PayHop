'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  keywords?: string;
}

interface OptionComboboxProps {
  id: string;
  label: string;
  hideLabel?: boolean;
  options: ComboboxOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  compact?: boolean;
}

export function OptionCombobox({
  id,
  label,
  hideLabel = false,
  options,
  value,
  onChange,
  placeholder = 'Cari pilihan...',
  compact = false,
}: OptionComboboxProps) {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return options;
    return options.filter((opt) => {
      const hay = `${opt.label} ${opt.description ?? ''} ${opt.keywords ?? ''}`.toLowerCase();
      return hay.includes(normalized);
    });
  }, [options, query]);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setQuery('');
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  function pickOption(option: ComboboxOption) {
    onChange(option.value);
    setIsOpen(false);
    setQuery('');
    inputRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(0);
        return;
      }
      setActiveIndex((prev) =>
        filteredOptions.length === 0 ? 0 : (prev + 1) % filteredOptions.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(0);
        return;
      }
      setActiveIndex((prev) =>
        filteredOptions.length === 0
          ? 0
          : (prev - 1 + filteredOptions.length) % filteredOptions.length
      );
    } else if (e.key === 'Enter' && isOpen) {
      e.preventDefault();
      const target = filteredOptions[activeIndex];
      if (target) pickOption(target);
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      setIsOpen(false);
      setQuery('');
    }
  }

  return (
    <div ref={containerRef} className="relative space-y-1">
      <label
        htmlFor={id}
        className={hideLabel ? 'sr-only' : 'block text-xs font-semibold text-slate-700'}
      >
        {label}
      </label>

      <div
        className={`flex items-center gap-2 rounded-lg px-2.5 transition-colors ${
          compact ? 'min-h-[40px]' : 'min-h-[44px]'
        } ${
          isOpen
            ? 'bg-white ring-2 ring-[#F9572A]/35'
            : 'bg-slate-100/90 hover:bg-slate-100'
        }`}
      >
        {isOpen && (
          <Search className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
        )}
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          autoComplete="off"
          value={isOpen ? query : selectedOption?.label ?? ''}
          placeholder={isOpen ? placeholder : selectedOption?.label ?? placeholder}
          onFocus={() => {
            setQuery('');
            setIsOpen(true);
            const currentIdx = options.findIndex((opt) => opt.value === value);
            setActiveIndex(currentIdx >= 0 ? currentIdx : 0);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          className="h-9 w-full min-w-0 bg-transparent text-xs font-semibold text-[#0F172A] placeholder:font-normal placeholder:text-slate-500 focus:outline-none"
        />
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-slate-500 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </div>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={label}
          className="absolute left-0 right-0 z-40 mt-1 max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
        >
          {filteredOptions.length === 0 ? (
            <p className="px-3 py-3 text-center text-xs text-slate-500">
              Tidak ada pilihan yang cocok.
            </p>
          ) : (
            filteredOptions.map((option, idx) => {
              const selected = option.value === value;
              const active = idx === activeIndex;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => pickOption(option)}
                  className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                    active ? 'bg-slate-100' : 'hover:bg-slate-50'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-[#0F172A]">
                      {option.label}
                    </span>
                    {option.description && (
                      <span className="block truncate text-[11px] text-slate-500">
                        {option.description}
                      </span>
                    )}
                  </span>
                  {selected && (
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-[#C23B15]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
