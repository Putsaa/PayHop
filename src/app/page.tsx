import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { RouteFinder } from '@/components/RouteFinder';
import { MOCK_EDGES, MOCK_PROVIDERS } from '@/lib/mock-data';

const POPULAR_PAIRS = [
  { from: 'BCA', to: 'Bank Mandiri', href: '/rute/bca-ke-mandiri' },
  { from: 'BCA', to: 'DANA', href: '/rute/bca-ke-dana' },
  { from: 'DANA', to: 'BCA', href: '/rute/dana-ke-bca' },
  { from: 'ShopeePay', to: 'BCA', href: '/rute/shopeepay-ke-bca' },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-xl font-extrabold tracking-tight text-[#0F172A] sm:text-2xl">
          Cari rute transfer termurah
        </h1>
        <p className="text-sm text-slate-500">
          Bandingkan biaya admin langsung dan lewat 1 bank digital atau e-wallet perantara.
        </p>
      </div>

      <RouteFinder
        providers={MOCK_PROVIDERS}
        edges={MOCK_EDGES}
        initialFrom="bca"
        initialTo="mandiri"
      />

      <section className="border-t border-slate-200 pt-5">
        <p className="text-xs font-semibold text-slate-500">Rute yang sering dicari</p>
        <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2 text-xs">
          {POPULAR_PAIRS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex items-center gap-1.5 text-slate-600 underline decoration-slate-300 underline-offset-4 hover:text-[#0F172A] hover:decoration-[#0F172A]"
            >
              <span>{item.from}</span>
              <ArrowRight className="h-3 w-3 text-slate-400" />
              <span>{item.to}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}