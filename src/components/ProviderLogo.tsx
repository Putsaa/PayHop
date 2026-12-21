'use client';

import { useState } from 'react';
import Image from 'next/image';
import { getProviderLogoAsset } from '@/lib/provider-meta';
import type { Provider } from '@/types/database';

interface ProviderLogoProps {
  provider: Provider;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  xs: { box: 'h-4 w-11', imgH: 'h-3.5 max-w-[44px]', padded: 'h-6 w-6', text: 'text-[10px]' },
  sm: { box: 'h-5 w-14', imgH: 'h-4 max-w-[56px]', padded: 'h-8 w-8', text: 'text-[11px]' },
  md: { box: 'h-6 w-[76px]', imgH: 'h-5 max-w-[76px]', padded: 'h-10 w-10', text: 'text-xs' },
  lg: { box: 'h-8 w-24', imgH: 'h-6 max-w-[96px]', padded: 'h-12 w-12', text: 'text-sm' },
} as const;

const FALLBACK_COLORS: Record<string, { short: string; color: string }> = {
  bca: { short: 'BCA', color: '#00529C' },
  mandiri: { short: 'mandiri', color: '#003D79' },
  bri: { short: 'BRI', color: '#00529C' },
  bni: { short: 'BNI', color: '#C94712' },
  bsi: { short: 'BSI', color: '#007A75' },
  blu: { short: 'blu', color: '#0077A8' },
  seabank: { short: 'SeaBank', color: '#C94B14' },
  jago: { short: 'Jago', color: '#9A6300' },
  dana: { short: 'DANA', color: '#0B6BB3' },
  gopay: { short: 'gopay', color: '#007B99' },
  ovo: { short: 'OVO', color: '#4C3494' },
  shopeepay: { short: 'SPay', color: '#C83B1F' },
};

export function ProviderLogo({
  provider,
  size = 'md',
  className = '',
}: ProviderLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const asset = getProviderLogoAsset(provider);
  const dims = SIZE_MAP[size];
  const isSvgOrExternal =
    Boolean(asset) &&
    (asset!.src.endsWith('.svg') || asset!.src.startsWith('http'));

  if (asset && !imgFailed) {
    if (asset.paddedSquare) {
      return (
        <span
          className={`inline-flex shrink-0 items-center justify-center overflow-hidden ${dims.box} ${className}`}
        >
          <Image
            src={asset.src}
            alt={provider.name}
            width={asset.width}
            height={asset.height}
            unoptimized={isSvgOrExternal}
            onError={() => setImgFailed(true)}
            className={`${dims.padded} w-auto max-w-none shrink-0 object-contain select-none mix-blend-multiply`}
          />
        </span>
      );
    }

    return (
      <span
        className={`inline-flex shrink-0 items-center justify-start ${className}`}
      >
        <Image
          src={asset.src}
          alt={provider.name}
          width={asset.width}
          height={asset.height}
          unoptimized={isSvgOrExternal}
          onError={() => setImgFailed(true)}
          className={`${dims.imgH} w-auto object-contain select-none`}
        />
      </span>
    );
  }

  const brand = FALLBACK_COLORS[provider.slug];

  return (
    <span
      style={{ color: brand?.color ?? '#0F172A' }}
      className={`inline-flex shrink-0 items-center font-extrabold tracking-tight select-none ${dims.text} ${className}`}
    >
      {brand?.short ?? provider.slug.toUpperCase()}
    </span>
  );
}
