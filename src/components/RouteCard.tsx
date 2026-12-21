'use client';

import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import type { RouteOption } from '@/types/database';
import { ProviderLogo } from './ProviderLogo';
import { VerifyBar } from './VerifyBar';

interface RouteCardProps {
  route: RouteOption;
}

function formatRupiah(amount: number): string {
  if (amount === 0) return 'Rp0';
  return `Rp${amount.toLocaleString('id-ID')}`;
}

export function RouteCard({ route }: RouteCardProps) {
  const [showSteps, setShowSteps] = useState(route.badge === 'cheapest');
  const isCheapest = route.badge === 'cheapest';

  return (
    <article className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="flex items-start justify-between gap-4 p-4 sm:p-5">
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span className={isCheapest ? 'font-semibold text-[#0F172A]' : ''}>
              {isCheapest
                ? 'Paling hemat'
                : route.type === 'direct'
                  ? 'Langsung (1 langkah)'
                  : 'Alternatif'}
            </span>

            {route.type === 'two_hop' && route.savingsVsDirect > 0 && (
              <>
                <span className="text-slate-300">&middot;</span>
                <span>Hemat {formatRupiah(route.savingsVsDirect)}</span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ProviderLogo provider={route.hops[0].from} />

            {route.hops.map((hop) => (
              <div key={hop.edge.id} className="inline-flex items-center gap-3">
                <div className="flex flex-col items-center leading-none">
                  <span className="text-[10px] font-medium text-slate-400 tabular-nums">
                    {formatRupiah(hop.edge.fee_amount)}
                  </span>
                  <ArrowRight className="mt-0.5 h-3.5 w-3.5 text-slate-300" />
                </div>
                <ProviderLogo provider={hop.to} />
              </div>
            ))}
          </div>

          <div className="space-y-0.5 text-xs text-slate-500">
            {route.hops.map((hop, idx) => (
              <p key={hop.edge.id}>
                {route.hops.length > 1 && (
                  <span className="font-medium text-slate-700">{idx + 1}. </span>
                )}
                <span className="font-medium text-slate-700">{hop.edge.method}</span>
                {hop.edge.quota_note && ` — ${hop.edge.quota_note}`}
                {hop.edge.min_amount > 0 &&
                  ` (min. ${formatRupiah(hop.edge.min_amount)})`}
              </p>
            ))}
          </div>
        </div>

        <div className="shrink-0 text-right">
          <div className="text-xl font-extrabold tracking-tight text-[#0F172A] tabular-nums sm:text-2xl">
            {formatRupiah(route.totalFee)}
          </div>
          <div className="text-[11px] text-slate-400">total admin</div>
        </div>
      </div>

      {showSteps && (
        <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-3.5 sm:px-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {route.hops.map((hop, hopIndex) => (
              <div key={hop.edge.id} className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  {route.hops.length > 1 && <span>Tahap {hopIndex + 1}:</span>}
                  <ProviderLogo provider={hop.from} size="sm" />
                  <ArrowRight className="h-3 w-3 text-slate-400" />
                  <ProviderLogo provider={hop.to} size="sm" />
                </div>
                <ol className="list-decimal space-y-1 pl-4 text-xs leading-relaxed text-slate-600">
                  {hop.edge.steps.map((step, stepIndex) => (
                    <li key={stepIndex}>{step}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-slate-100 px-4 py-2.5 text-xs sm:px-5 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowSteps((prev) => !prev)}
            className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-[#0F172A] cursor-pointer"
          >
            <span>{showSteps ? 'Tutup cara transfer' : 'Lihat cara transfer'}</span>
            {showSteps ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          <VerifyBar hops={route.hops} />
        </div>
      </div>
    </article>
  );
}