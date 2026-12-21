import type { Provider, ProviderCategory } from '@/types/database';

export interface ProviderLogoAsset {
  src: string;
  width: number;
  height: number;
  /** True when the source raster has square padding around a horizontal wordmark */
  paddedSquare?: boolean;
}

export const LOCAL_LOGO_ASSETS: Record<string, ProviderLogoAsset> = {
  bca: { src: '/logos/bca.svg', width: 1000, height: 313 },
  mandiri: { src: '/logos/mandiri.svg', width: 213, height: 62 },
  bri: { src: '/logos/bri.svg', width: 512, height: 192 },
  bni: { src: '/logos/bni.svg', width: 200, height: 58 },
  bsi: { src: '/logos/bsi.svg', width: 135, height: 38 },
  blu: { src: '/logos/blu.png', width: 320, height: 320, paddedSquare: true },
  seabank: { src: '/logos/seabank.svg', width: 252, height: 81 },
  jago: { src: '/logos/jago.svg', width: 120, height: 39 },
  dana: { src: '/logos/dana.svg', width: 382, height: 109 },
  gopay: { src: '/logos/gopay.svg', width: 258, height: 60 },
  ovo: { src: '/logos/ovo.svg', width: 77, height: 24 },
  shopeepay: { src: '/logos/shopeepay.png', width: 320, height: 320, paddedSquare: true },
};

export const CATEGORY_LABELS: Record<ProviderCategory, string> = {
  bank: 'Bank',
  digital_bank: 'Bank Digital',
  ewallet: 'E-Wallet',
  cash: 'Tunai',
};

export const CATEGORY_ORDER: ProviderCategory[] = [
  'bank',
  'digital_bank',
  'ewallet',
  'cash',
];

export const PROVIDER_ALIASES: Record<string, string[]> = {
  bca: ['bank central asia', 'mybca', 'm-bca', 'mbca', 'klikbca'],
  mandiri: ['bank mandiri', 'livin', 'bmri'],
  bri: ['bank rakyat indonesia', 'brimo', 'briva'],
  bni: ['bank negara indonesia', 'wondr', 'bni mobile'],
  bsi: ['bank syariah indonesia', 'byond', 'bsi mobile'],
  blu: ['blu by bca digital', 'bca digital', 'blubybcadigital', 'blurewards'],
  seabank: ['sea bank', 'shopee bank', 'bke'],
  jago: ['bank jago', 'kantong jago', 'artos'],
  dana: ['dana id', 'dompet digital dana'],
  gopay: ['go pay', 'gojek', 'tokopedia'],
  ovo: ['ovo cash', 'grab'],
  shopeepay: ['spay', 'shopee pay', 'shopee'],
};

export function getProviderSearchTerms(provider: Provider): string {
  const aliases = PROVIDER_ALIASES[provider.slug] ?? [];
  const category = CATEGORY_LABELS[provider.category] ?? provider.category;
  return [provider.name, provider.slug, category, ...aliases]
    .join(' ')
    .toLowerCase();
}

export function matchesProviderQuery(provider: Provider, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  const haystack = getProviderSearchTerms(provider);
  const tokens = normalized.split(/\s+/).filter(Boolean);
  return tokens.every((token) => haystack.includes(token));
}

export function getProviderLogoAsset(provider: Provider): ProviderLogoAsset | null {
  const local = LOCAL_LOGO_ASSETS[provider.slug];
  if (local) return local;
  if (provider.logo_url) {
    return { src: provider.logo_url, width: 128, height: 40 };
  }
  return null;
}

export function formatRupiah(amount: number): string {
  if (amount === 0) return 'Rp0';
  return `Rp${amount.toLocaleString('id-ID')}`;
}

export function formatIndonesianDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Tanggal belum tersedia';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function getPreferredPopularPairs(
  providers: Provider[]
): { from: Provider; to: Provider; href: string }[] {
  const bySlug = new Map(providers.map((p) => [p.slug, p]));
  const desired: [string, string][] = [
    ['bca', 'mandiri'],
    ['bca', 'dana'],
    ['dana', 'bca'],
    ['shopeepay', 'bca'],
    ['bca', 'bri'],
    ['gopay', 'bca'],
  ];

  const pairs: { from: Provider; to: Provider; href: string }[] = [];
  for (const [fromSlug, toSlug] of desired) {
    const from = bySlug.get(fromSlug);
    const to = bySlug.get(toSlug);
    if (from && to) {
      pairs.push({
        from,
        to,
        href: `/rute/${from.slug}-ke-${to.slug}`,
      });
    }
  }
  return pairs;
}
