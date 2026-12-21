import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ProviderLogo } from '@/components/ProviderLogo';
import { RouteFinder } from '@/components/RouteFinder';
import { getActiveCatalog } from '@/lib/catalog';
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  getPreferredPopularPairs,
} from '@/lib/provider-meta';

export default async function HomePage() {
  const { providers, edges } = await getActiveCatalog();
  const popularPairs = getPreferredPopularPairs(providers);

  const groupedDirectory = CATEGORY_ORDER.map((category) => ({
    category,
    label: CATEGORY_LABELS[category],
    items: providers.filter((p) => p.category === category),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="space-y-10 sm:space-y-12">
      <section className="space-y-2">
        <h1 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold tracking-tight text-[#0F172A]">
          Cari rute transfer termurah
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
          Bandingkan biaya admin transfer langsung dan lewat satu bank digital atau e-wallet perantara menggunakan data tarif yang tersimpan di PayHop.
        </p>
      </section>

      <RouteFinder
        providers={providers}
        edges={edges}
        initialFrom="bca"
        initialTo="mandiri"
      />

      {popularPairs.length > 0 && (
        <section
          id="rute-populer"
          className="scroll-mt-24 border-t border-slate-200 pt-8"
        >
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#0F172A]">
              Rute populer
            </h2>
            <p className="text-xs text-slate-600">
              Buka halaman perbandingan khusus untuk pasangan bank dan e-wallet yang sering dicek.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {popularPairs.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-[#0F172A] transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <ProviderLogo provider={item.from} size="sm" />
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <ProviderLogo provider={item.to} size="sm" />
                </span>
                <span className="shrink-0 text-right text-[11px] font-medium text-slate-600">
                  {item.from.name} ke {item.to.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section
        id="direktori-bank"
        className="scroll-mt-24 border-t border-slate-200 pt-8"
      >
        <div className="space-y-1">
          <h2 className="text-base font-bold text-[#0F172A]">
            Bank dan e-wallet didukung
          </h2>
          <p className="text-xs text-slate-600">
            Pilih salah satu penyedia untuk langsung membuka perbandingan transfer dari akun tersebut.
          </p>
        </div>

        <div className="mt-5 space-y-6">
          {groupedDirectory.map((group) => (
            <div key={group.category} className="space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-600">
                {group.label}
              </h3>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {group.items.map((provider) => {
                  const fallbackTarget =
                    provider.slug === 'bca' ? 'mandiri' : 'bca';
                  const hasTarget = providers.some(
                    (p) => p.slug === fallbackTarget
                  );
                  const targetSlug = hasTarget
                    ? fallbackTarget
                    : providers.find((p) => p.slug !== provider.slug)?.slug ??
                      provider.slug;

                  return (
                    <Link
                      key={provider.id}
                      href={`/rute/${provider.slug}-ke-${targetSlug}`}
                      className="flex min-h-[72px] flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-center transition-colors hover:border-slate-300 hover:bg-slate-50"
                    >
                      <ProviderLogo provider={provider} size="md" />
                      <span className="text-xs font-semibold text-slate-700">
                        {provider.name}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
