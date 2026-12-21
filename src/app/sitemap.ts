import type { MetadataRoute } from 'next';
import { getActiveCatalog } from '@/lib/catalog';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? 'https://pay-hop.vercel.app'
  ).replace(/\/$/, '');

  const { providers } = await getActiveCatalog();
  const now = new Date();

  const pairUrls: MetadataRoute.Sitemap = [];
  for (const from of providers) {
    for (const to of providers) {
      if (from.slug === to.slug) continue;
      pairUrls.push({
        url: `${baseUrl}/rute/${from.slug}-ke-${to.slug}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
  }

  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1,
    },
    ...pairUrls,
  ];
}