import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import { ProviderLogo } from '@/components/ProviderLogo';
import { RouteFinder } from '@/components/RouteFinder';
import { getActiveCatalog } from '@/lib/catalog';
import type { Provider } from '@/types/database';

interface RoutePairPageProps {
  params: Promise<{ pair: string }>;
}

function parsePair(pair: string | undefined, providers: Provider[]) {
  if (!pair) return null;

  const parts = decodeURIComponent(pair).toLowerCase().split('-ke-');
  if (parts.length !== 2) return null;

  const from = providers.find((p) => p.slug === parts[0]);
  const to = providers.find((p) => p.slug === parts[1]);
  if (!from || !to) return null;

  return { from, to };
}

export async function generateStaticParams() {
  const { providers } = await getActiveCatalog();
  const params: { pair: string }[] = [];

  for (const from of providers) {
    for (const to of providers) {
      if (from.slug !== to.slug) {
        params.push({ pair: `${from.slug}-ke-${to.slug}` });
      }
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: RoutePairPageProps): Promise<Metadata> {
  const [{ pair }, { providers }] = await Promise.all([
    params,
    getActiveCatalog(),
  ]);
  const parsed = parsePair(pair, providers);

  if (!parsed) {
    return { title: 'Rute tidak ditemukan: PayHop' };
  }

  return {
    title: `Transfer ${parsed.from.name} ke ${parsed.to.name} Termurah: PayHop`,
    description: `Bandingkan biaya admin transfer dari ${parsed.from.name} ke ${parsed.to.name} secara langsung maupun lewat perantara.`,
  };
}

async function RoutePairContent({
  params,
}: {
  params: Promise<{ pair: string }>;
}) {
  const [{ pair }, { providers, edges }] = await Promise.all([
    params,
    getActiveCatalog(),
  ]);
  const parsed = parsePair(pair, providers);

  if (!parsed) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Link
          href="/"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md text-xs font-semibold text-slate-600 transition-colors hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke semua rute</span>
        </Link>

        <div className="space-y-2">
          <h1 className="flex flex-wrap items-center gap-3 text-[clamp(1.4rem,2.8vw,1.9rem)] font-extrabold tracking-tight text-[#0F172A]">
            <ProviderLogo provider={parsed.from} size="lg" />
            <span>{parsed.from.name}</span>
            <ArrowRight className="h-5 w-5 text-slate-400" aria-hidden="true" />
            <ProviderLogo provider={parsed.to} size="lg" />
            <span>{parsed.to.name}</span>
          </h1>
          <p className="text-sm text-slate-600">
            Perbandingan jalur langsung dan lewat perantara untuk menekan biaya admin transfer.
          </p>
        </div>
      </div>

      <RouteFinder
        providers={providers}
        edges={edges}
        initialFrom={parsed.from.slug}
        initialTo={parsed.to.slug}
      />
    </div>
  );
}

export default function RoutePairPage({ params }: RoutePairPageProps) {
  return (
    <Suspense
      fallback={
        <div
          className="space-y-4 py-4"
          role="status"
          aria-live="polite"
        >
          <p className="text-sm font-medium text-slate-600">
            Memuat data rute transfer...
          </p>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]">
            <div className="h-80 rounded-xl border border-slate-200 bg-white" />
            <div className="space-y-3">
              <div className="h-36 rounded-xl border border-slate-200 bg-white" />
              <div className="h-36 rounded-xl border border-slate-200 bg-white" />
            </div>
          </div>
        </div>
      }
    >
      <RoutePairContent params={params} />
    </Suspense>
  );
}
