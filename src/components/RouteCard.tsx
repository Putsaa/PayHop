'use client';

import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { formatIndonesianDate, formatRupiah } from '@/lib/provider-meta';
import type { RouteOption } from '@/types/database';
import { ProviderLogo } from './ProviderLogo';
import { VerifyBar } from './VerifyBar';

interface RouteCardProps {
  route: RouteOption;
  defaultOpenSteps?: boolean;
}

export function RouteCard({
  route,
  defaultOpenSteps = false,
}: RouteCardProps) {
  const [showSteps, setShowSteps] = useState(defaultOpenSteps);
  const [verifiedAt, setVerifiedAt] = useState(route.lastVerifiedAt);
  const isCheapest = route.badge === 'cheapest';
  const isFree = route.totalFee === 0;

  return (
    <article
      className={`overflow-hidden rounded-xl border bg-white transition-colors ${
        isCheapest ? 'border-[#C23B15]/40' : 'border-slate-200'
      }`}
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-4">
            {/* Functional status line */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {isCheapest ? (
                <span className="rounded-md bg-[#FFF5F2] px-2 py-0.5 font-semibold text-[#C23B15]">
                  Paling hemat
                </span>
              ) : (
                <span className="font-semibold text-slate-700">
                  {route.type === 'direct' ? 'Langsung (1 langkah)' : 'Alternatif (2 langkah)'}
                </span>
              )}

              {route.type === 'two_hop' && route.savingsVsDirect > 0 && (
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                  Hemat {formatRupiah(route.savingsVsDirect)}
                </span>
              )}

              <span className="text-slate-500">
                Dicek {formatIndonesianDate(verifiedAt)}
              </span>
            </div>

            {/* Signature PayHop hop path diagram */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <div className="flex min-h-[36px] items-center py-1">
                <ProviderLogo provider={route.hops[0].from} size="md" />
              </div>

              {route.hops.map((hop) => (
                <div key={hop.edge.id} className="inline-flex items-center gap-2 sm:gap-3">
                  <div className="flex flex-col items-center gap-1">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[11px] font-bold tabular-nums leading-none ${
                        hop.edge.fee_amount === 0
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {formatRupiah(hop.edge.fee_amount)}
                    </span>
                    <div className="flex items-center">
                      <span className="h-[1.5px] w-4 bg-slate-300 sm:w-6" aria-hidden="true" />
                      <ArrowRight
                        className="-ml-1 h-3.5 w-3.5 text-slate-500"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div className="flex min-h-[36px] items-center py-1">
                    <ProviderLogo provider={hop.to} size="md" />
                  </div>
                </div>
              ))}
            </div>

            {/* Route method details */}
            <div className="space-y-1 text-xs leading-relaxed text-slate-600">
              {route.hops.map((hop, idx) => (
                <p key={hop.edge.id}>
                  {route.hops.length > 1 && (
                    <span className="font-semibold text-[#0F172A]">Tahap {idx + 1}: </span>
                  )}
                  <span className="font-semibold text-[#0F172A]">{hop.edge.method}</span>
                  {hop.edge.quota_note && ` (${hop.edge.quota_note})`}
                  {hop.edge.min_amount > 0 &&
                    `, min. ${formatRupiah(hop.edge.min_amount)}`}
                  {hop.edge.max_amount !== null &&
                    `, maks. ${formatRupiah(hop.edge.max_amount)}`}
                </p>
              ))}
            </div>
          </div>

          {/* Focal fee metric */}
          <div className="flex items-baseline justify-between border-t border-slate-100 pt-3 sm:block sm:shrink-0 sm:border-t-0 sm:pt-0 sm:text-right">
            <span className="text-xs font-medium text-slate-500 sm:hidden">
              Total biaya admin
            </span>
            <div>
              <div
                className={`text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl ${
                  isFree ? 'text-emerald-700' : 'text-[#0F172A]'
                }`}
              >
                {formatRupiah(route.totalFee)}
              </div>
              <div className="hidden text-xs font-medium text-slate-500 sm:block">
                total admin
              </div>
            </div>
          </div>
        </div>
      </div>

      {showSteps && (
        <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-4 sm:px-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {route.hops.map((hop, hopIndex) => (
              <div key={hop.edge.id} className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#0F172A]">
                  {route.hops.length > 1 && <span>Tahap {hopIndex + 1}:</span>}
                  <ProviderLogo provider={hop.from} size="xs" />
                  <ArrowRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  <ProviderLogo provider={hop.to} size="xs" />
                </div>
                {hop.edge.steps.length > 0 ? (
                  <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
                    {hop.edge.steps.map((step, stepIndex) => (
                      <li key={stepIndex}>{step}</li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-xs text-slate-500">
                    Ikuti instruksi transfer {hop.edge.method} di aplikasi {hop.from.name}.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-slate-100 px-4 py-3 sm:px-5">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              aria-expanded={showSteps}
              onClick={() => setShowSteps((prev) => !prev)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-slate-100"
            >
              <span>{showSteps ? 'Tutup cara transfer' : 'Lihat cara transfer'}</span>
              {showSteps ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <VerifyBar
            hops={route.hops}
            onVerified={(iso) => setVerifiedAt(iso)}
          />
        </div>
      </div>
    </article>
  );
}
