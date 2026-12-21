import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RouteFinder } from '@/components/RouteFinder';
import { MOCK_EDGES, MOCK_PROVIDERS } from '@/lib/mock-data';

interface RoutePairPageProps {
  params: Promise<{ pair: string }>;
}

function parsePair(pair: string) {
  const parts = pair.toLowerCase().split('-ke-');
  if (parts.length !== 2) return null;

  const from = MOCK_PROVIDERS.find((p) => p.slug === parts[0]);
  const to = MOCK_PROVIDERS.find((p) => p.slug === parts[1]);
  if (!from || !to) return null;

  return { from, to };
}

export async function generateMetadata({ params }: RoutePairPageProps): Promise<Metadata> {
  const { pair } = await params;
  const parsed = parsePair(pair);

  if (!parsed) {
    return { title: 'Rute tidak ditemukan — PayHop' };
  }

  return {
    title: `Transfer ${parsed.from.name} ke ${parsed.to.name} Termurah — PayHop`,
    description: `Bandingkan biaya admin transfer dari ${parsed.from.name} ke ${parsed.to.name} secara langsung maupun lewat perantara.`,
  };
}

export default async function RoutePairPage({ params }: RoutePairPageProps) {
  const { pair } = await params;
  const parsed = parsePair(pair);

  if (!parsed) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-extrabold tracking-tight text-[#0F172A] sm:text-2xl">
          Transfer {parsed.from.name} ke {parsed.to.name}
        </h1>
        <p className="text-sm text-slate-500">
          Perbandingan jalur langsung dan lewat perantara untuk menekan biaya admin.
        </p>
      </div>

      <RouteFinder
        providers={MOCK_PROVIDERS}
        edges={MOCK_EDGES}
        initialFrom={parsed.from.slug}
        initialTo={parsed.to.slug}
      />
    </div>
  );
}