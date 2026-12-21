'use client';

import { useState } from 'react';
import type { Provider } from '@/types/database';

interface ProviderLogoProps {
  provider: Provider;
  size?: 'sm' | 'md';
}

// Fallback mark singkat jika file gambar di public/logos/ belum tersedia
const FALLBACK_BRANDS: Record<string, { short: string; color: string }> = {
  bca: { short: 'BCA', color: '#00529C' },
  mandiri: { short: 'mandiri', color: '#003D79' },
  bri: { short: 'BRI', color: '#00529C' },
  bni: { short: 'BNI', color: '#F15A23' },
  bsi: { short: 'BSI', color: '#00A39D' },
  blu: { short: 'blu', color: '#00A8E8' },
  seabank: { short: 'SeaBank', color: '#F26522' },
  jago: { short: 'Jago', color: '#E69500' },
  dana: { short: 'DANA', color: '#118EEA' },
  gopay: { short: 'gopay', color: '#00AED6' },
  ovo: { short: 'OVO', color: '#4C3494' },
  shopeepay: { short: 'SPay', color: '#EE4D2D' },
};

export function ProviderLogo({ provider, size = 'md' }: ProviderLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const imgHeight = size === 'sm' ? 'h-4 max-w-[64px]' : 'h-6 max-w-[88px]';
  const fallbackText = size === 'sm' ? 'text-xs' : 'text-sm';

  if (provider.logo_url && !imgFailed) {
    return (
      <img
        src={provider.logo_url}
        alt={provider.name}
        title={provider.name}
        onError={() => setImgFailed(true)}
        className={`${imgHeight} w-auto object-contain select-none`}
      />
    );
  }

  const brand = FALLBACK_BRANDS[provider.slug];

  return (
    <span
      title={provider.name}
      aria-label={provider.name}
      style={{ color: brand?.color ?? '#0F172A' }}
      className={`${fallbackText} font-extrabold tracking-tight select-none`}
    >
      {brand?.short ?? provider.slug.toUpperCase()}
    </span>
  );
}